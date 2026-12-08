---
name: history-youtube-upload
description: "Authenticate with Google OAuth 2.0 (Desktop Loopback + PKCE S256), inspect MP4 Shorts eligibility, and upload vertical 9:16 historical Shorts to YouTube via the YouTube Data API v3 chunked resumable uploader (`scripts/youtube_upload.mjs` and `studio-cli.mjs upload` / `youtube`)."
---

# Historical Shorts — YouTube Upload Skill (`youtube_upload.mjs`)

Use this skill whenever the user wants to **configure YouTube OAuth credentials**, **check Shorts MP4 upload readiness**, or **upload an exported `.mp4` Short to YouTube** directly from **Animated History Studio** (`<workspace>` or `<plugin-root>`).

The uploader uses **only Node.js built-ins + global `fetch`** (zero npm dependencies) and runs via Antigravity's `agy-node`.

> [!IMPORTANT]
> - **Proactive Post-Export Prompt**: In the **very first reply right after creating and exporting a video**, the agent proactively runs `studio-cli.mjs youtube check-auth` and asks the user whether they want to upload the Short to YouTube — and if OAuth isn't configured yet, asks if they want to add/set up YouTube Shorts upload support right now.
> - **Zero Secrets in the Repository**: Client credentials and OAuth tokens are stored **outside** the plugin/repo in `~/.gemini/config/animated_history_studio/youtube-auth.json` (overridable via `HISTORY_STUDIO_CONFIG_DIR` or `--config-dir`, or `YOUTUBE_CLIENT_ID` / `YOUTUBE_CLIENT_SECRET` / `YOUTUBE_REFRESH_TOKEN` / `YOUTUBE_ACCESS_TOKEN` env vars). Never commit `client_secret*.json`, `youtube-auth*.json`, or `*oauth*secret*.json`.

---

## Step 1: Check Current Auth Status

```bash
agy-node "<plugin-root>/skills/history-youtube-upload/scripts/youtube_upload.mjs" check-auth
# Or from <workspace>:
agy-node scripts/studio-cli.mjs youtube check-auth --json
```

If client credentials and tokens are already configured, skip directly to **Step 3/4** (`inspect` / `upload`) or offer immediate Shorts upload. Otherwise, ask if the user wants to set up YouTube Shorts upload support right now and guide them through **Step 2**.

---

## Step 2: One-Time Google Cloud Console Desktop OAuth 2.0 Setup

1. **Create or select a Google Cloud project**: Open [Google Cloud Console](https://console.cloud.google.com/) and create/select a project.
2. **Enable YouTube Data API v3**: Open **APIs & Services → Library**, search **YouTube Data API v3**, and click **Enable**.
3. **Configure OAuth consent screen**:
   - Go to **APIs & Services → OAuth consent screen** (choose **External** unless inside a Workspace org).
   - Fill in app name & support email.
   - Under **Test users**, add your own Google/YouTube account email (required while the app is in **Testing** mode).
   - Add scopes: `https://www.googleapis.com/auth/youtube.upload`, `https://www.googleapis.com/auth/youtube.readonly`, and `https://www.googleapis.com/auth/youtube` (enables reading schedules, uploading, and rescheduling existing videos; OAuth login sends `prompt=select_account consent` so Brand Account channels can be picked directly).
4. **Create a Desktop App OAuth Client ID**:
   - Go to **APIs & Services → Credentials → + Create Credentials → OAuth client ID**.
   - Application type: **Desktop app** (required for `127.0.0.1` loopback redirect).
   - Click **Download JSON** (`client_secret_*.json`).
5. **Save Client Credentials & Sign In**:
   ```bash
   # Save from downloaded JSON (or pass --client-id <id> --client-secret <secret>)
   agy-node scripts/studio-cli.mjs youtube set-client "<path_to_client_secret.json>"

   # Authenticate in browser via 127.0.0.1 loopback + PKCE (S256)
   agy-node scripts/studio-cli.mjs youtube login
   # (Use --no-browser to print the URL without auto-opening, or --port <N> for a fixed loopback port)

   # Confirm channel & masked token status
   agy-node scripts/studio-cli.mjs youtube check-auth
   ```

---

## Step 3: Important YouTube Data API v3 Constraints

- **Unverified ("Testing") Apps Lock Uploads to `private`**: If your Google Cloud OAuth consent screen has not completed Google's verification/audit process, YouTube automatically locks all API-uploaded videos to **`private`** regardless of the requested status (`--privacy private` is the safe default). You can still flip visibility manually in YouTube Studio after reviewing.
- **Daily Quota Cost (`1,600` units per upload)**: `videos.insert` consumes **`1,600` quota units** out of the standard **`10,000` units/day** free project quota (~6 uploads/day before requesting a quota increase).
- **Multi-Video Batch Uploads & Smart Queue Scheduling (Run Sequentially From Merged Workspace)**:
  - Always inspect existing scheduled uploads (`publishAt`) on the authenticated YouTube channel before scheduling new uploads, and invoke `studio-cli.mjs upload` **sequentially** (never concurrently) so OAuth token refreshes never race on `youtube-auth.json`.
  - **Default Spacing & Quiet Hours**: Schedule new uploads sequentially in **2–3 hour windows** (default **3-hour cadence**) after the latest scheduled video on the channel, and **NEVER schedule any video between 12:00 AM and 7:00 AM local time** — automatically roll any overnight slot forward to **7:30 AM** the next morning (e.g., `10:30 PM` → `7:30 AM` → `10:30 AM`).
  - For batches larger than 6 videos, warn about the daily free quota (`1,600` units/upload ≈ 6/day) and spread across days with `--publish-at <ISO-8601>` + `--privacy private`.
- **Shorts Eligibility Rules**:
  - Aspect ratio: **Vertical 9:16** (e.g., `1080×1920` or `720×1280`) or square `1:1`.
  - Duration: **`<= 60s` recommended** for classic Shorts (`<= 180s` max accepted by YouTube Shorts).
  - `#Shorts` tag: Automatically appended to the title/description by `buildShortsMetadata` unless `--no-shorts-tag` is passed (title clamped to `<= 100` chars; tags trimmed to `500`-char total budget).
  - Defaults: `--privacy private`, `--category 27` (Education), `--made-for-kids false`.
  - Scheduled publish (`--publish-at <ISO-8601>`) requires `--privacy private`.

---

## Step 4: Inspect MP4 & Upload (`youtube_upload.mjs` & `studio-cli.mjs`)

### Inspect MP4 Shorts Readiness (Pure-JS ISO BMFF Parser)
```bash
agy-node scripts/studio-cli.mjs youtube inspect ./exports/history-zimmermann-telegram-1080p-9x16.mp4 --json
```
Verifies `ftyp`, `mvhd` duration, `tkhd` dimensions, `avc1` video & `mp4a`/`soun` audio tracks, `isVertical`, `durationSec <= 180`, `withinClassic60s`, `hasAudio`, `isShortsEligible`, and `warnings`.

### Dry-Run Metadata & Validation Check (Zero Quota / Zero Network)
```bash
agy-node scripts/studio-cli.mjs upload \
  --file ./exports/history-zimmermann-telegram-1080p-9x16.mp4 \
  --title "How a Secret Telegram Dragged the US Into WWI" \
  --privacy private \
  --dry-run --json
```

### One-Shot Export + Upload from Scene ID
```bash
# Auto-exports 1080p 9:16 MP4 (if missing) and auto-fills title/description from scene metadata:
agy-node scripts/studio-cli.mjs upload \
  --scene zimmermann-telegram \
  --resolution 1080p \
  --privacy private \
  --tags "history,ww1,maplore,shorts"
```

### Direct `youtube_upload.mjs` CLI Reference

| Subcommand | Flags & Purpose |
|---|---|
| `check-auth` | `[--config-dir <dir>] [--json]` — Reports masked client/token status, expiry, and channel title |
| `set-client` | `<client_secret.json>` or `--client-id <id> --client-secret <secret>` `[--config-dir <dir>] [--json]` |
| `login` | `[--no-browser] [--port <port>] [--config-dir <dir>] [--json]` — OAuth 2.0 Loopback + PKCE `S256` |
| `logout` | `[--all] [--config-dir <dir>] [--json]` — Clears saved tokens (and client creds if `--all`) |
| `inspect` | `<video.mp4> [--json]` — Inspects MP4 boxes and Shorts eligibility |
| `upload` | `<video.mp4>` `[--title <text>]` `[--description <text>]` `[--tags <csv>]` `[--privacy private\|unlisted\|public]` `[--category 27]` `[--made-for-kids true\|false]` `[--publish-at <ISO-8601>]` `[--thumbnail <img_path>]` `[--no-shorts-tag]` `[--chunk-mb 8]` `[--dry-run]` `[--config-dir <dir>]` `[--json]` |

**`studio-cli.mjs upload` extra flags**: `--file <mp4>`, `--scene <id>` (default `zimmermann-telegram`), `--resolution 1080p|720p|1080p-landscape|720p-landscape`, `--footage <actId>`, `--timeout <sec>`, `--skip-export`. (Also honors `YOUTUBE_UPLOAD_MOCK=1` for offline tests.)

---

## Step 5: Deliver Links to the User
After `upload` succeeds, share the returned links clearly:
- **Shorts URL**: `https://youtube.com/shorts/<videoId>` (`shortsUrl`)
- **Watch URL**: `https://www.youtube.com/watch?v=<videoId>` (`watchUrl`)
- **YouTube Studio Editor**: `https://studio.youtube.com/video/<videoId>/edit` (`studioUrl`)
- Remind the user if `--privacy private` was used (or if the Cloud app is in Testing mode) so they can publish when ready.
