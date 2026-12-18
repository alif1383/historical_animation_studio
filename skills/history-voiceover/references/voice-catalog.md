# Animated History Studio — Voice & Character Casting Catalog (`VOICE_CATALOG.md`)

> **Mandatory Scene Voice Casting Rule**: Before generating narration or dialogue with `skills/history-voiceover` (`scripts/generate_audio.mjs`), always consult this catalog (mirrored at `skills/history-voiceover/references/voice-catalog.md`, or query `agy-node scripts/generate_audio.mjs voices --theme <theme> ...`) to cast voices matching **gender**, **ageGroup**, **roughness**, **pitch**, **energy**, **accentAffinity**, and **historical theme**.
>
> All **30** prebuilt Google AI Studio Gemini TTS voices (`VOICE_CATALOG`) and all **34** historical presets (`CHARACTER_VOICE_PRESET_CATALOG`) are exported as typed constants from [`src/audio/voices.ts`](../src/audio/voices.ts) and [`src/audio/soundEngine.ts`](../src/audio/soundEngine.ts).

---

## 1. Historical Theme -> Voice Casting Quick Lookup

| Historical Theme / Era | Primary Narrator (`--character` / `--voice`) | Alternate Narrator | Recommended Character Voices (`--character <preset>` -> Voice) | `--style` & Expressive Direction |
| :--- | :--- | :--- | :--- | :--- |
| **YouTube Shorts / MapLore Explainers** (`shorts`, `geopolitics`) | `shorts_narrator` (`Fenrir` — young_adult, warm_clear, bold_theatrical) | `history_narrator` (`Schedar`) or `Zephyr` (bright, crystalline) | `historian` -> `Erinome`<br>`newsreel_announcer` -> `Sadachbia`<br>`codebreaker` -> `Erinome` | `"Fast-paced, punchy YouTube Shorts history explainer"` with `<short pause>` before twists |
| **World War I & Diplomacy** (`ww1`, `telegram`, `diplomacy`) | `history_narrator` (`Schedar` — adult, warm_clear, steady_measured) | `documentary_narrator` (`Charon`) | `british_officer` -> `Iapetus`<br>`american_general` -> `Alnilam`<br>`diplomat` -> `Algieba`<br>`chancellor` -> `Enceladus`<br>`president` -> `Sadaltager` | `"Crisp British RP Room 40 officer"` (`Iapetus`), `"Calculating continental diplomat"` (`Algieba`) |
| **World War II & Aviation** (`ww2`, `airlift`, `aviation`) | `shorts_narrator` (`Fenrir`) or `documentary_narrator` (`Charon`) | `war_correspondent` (`Kore`) | `pilot` -> `Fenrir`<br>`prime_minister` -> `Rasalgethi`<br>`soldier` -> `Orus`<br>`rebel` -> `Zubenelgenubi`<br>`newsreel_announcer` -> `Sadachbia` | `"1940s mid-Atlantic Movietone newsreel"` (`Sadachbia`), `"Rousing wartime parliamentary oratory"` (`Rasalgethi`) |
| **Cold War & Espionage** (`cold_war`, `espionage`) | `documentary_narrator` (`Charon` — mature_elder, husky_textured, low) | `Umbriel` (smooth, calm) | `spy` -> `Umbriel`<br>`codebreaker` -> `Erinome`<br>`chancellor` -> `Enceladus`<br>`ambassador` -> `Despina` | `"Hushed, guarded Cold War intelligence operative"` with `<gasp>`, `<short pause>` |
| **Ancient / Classical & Medieval** (`ancient`, `medieval`, `royal`) | `documentary_narrator` (`Charon`) or `scholar` (`Rasalgethi`) | `Aoede` (lyrical chronicle) | `emperor` -> `Sadaltager`<br>`pharaoh` -> `Gacrux`<br>`king` -> `Sadaltager`<br>`queen` -> `Despina`<br>`knight` -> `Fenrir`<br>`herald` -> `Puck` | `"Commanding imperial Roman authority"` (`Sadaltager`), `"Theatrical town crier"` (`Puck`) |
| **Exploration, Naval & Revolution** (`naval`, `exploration`, `revolution`) | `history_narrator` (`Schedar`) | `Autonoe` (bright explorer) | `admiral` -> `Sadaltager`<br>`navigator` -> `Callirrhoe`<br>`explorer` -> `Autonoe`<br>`revolutionary` -> `Pulcherrima` | `"Fiery revolutionary orator"` (`Pulcherrima`), `"Steady maritime navigator"` (`Callirrhoe`) |

---

## 2. All 30 Prebuilt Gemini TTS Voices (`VOICE_CATALOG`)

| # | Voice | Gender | Age Group | Pitch | Tone | Roughness | Energy | Best Historical Roles & Themes |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **`Zephyr`** | `female` | `young_adult` | `medium_high` | Bright | `crystalline` | `upbeat_playful` | `shorts_narrator`, `courier`, `explorer` (`shorts`, `aviation`, `revolution`) |
| 2 | **`Puck`** | `male` | `child_youth` | `medium_high` | Upbeat | `warm_clear` | `upbeat_playful` | `herald`, `shorts_narrator`, `rebel` (`medieval`, `shorts`, `comedy`) |
| 3 | **`Charon`** | `male` | `mature_elder` | `low` | Informative | `husky_textured` | `steady_measured` | `documentary_narrator`, `general`, `veteran` (`documentary`, `ww1`, `ww2`, `cold_war`) |
| 4 | **`Kore`** | `female` | `young_adult` | `medium` | Firm | `warm_clear` | `steady_measured` | `war_correspondent`, `codebreaker`, `commander` (`ww2`, `ww1`, `shorts`) |
| 5 | **`Fenrir`** | `male` | `young_adult` | `medium` | Excitable | `warm_clear` | `bold_theatrical` | `shorts_narrator`, `pilot`, `knight`, `commander` (`shorts`, `aviation`, `ww2`, `medieval`) |
| 6 | **`Leda`** | `female` | `child_youth` | `high` | Youthful | `crystalline` | `upbeat_playful` | `messenger`, `citizen`, eyewitness diaries (`shorts`, `education`, `ww2`) |
| 7 | **`Orus`** | `male` | `adult` | `medium_low` | Firm | `warm_clear` | `steady_measured` | `soldier`, `senator`, `officer`, `engineer` (`ww1`, `ww2`, `infantry`) |
| 8 | **`Aoede`** | `female` | `adult` | `medium_high` | Breezy | `smooth` | `breezy_natural` | `historian`, `explorer`, `biographer` (`renaissance`, `exploration`, `culture`) |
| 9 | **`Callirrhoe`** | `female` | `young_adult` | `medium` | Easy-going | `smooth` | `breezy_natural` | `navigator`, `cartographer`, `explorer` (`naval`, `exploration`, `map`) |
| 10 | **`Autonoe`** | `female` | `adult` | `medium_high` | Bright | `crystalline` | `upbeat_playful` | `explorer`, `inventor`, `history_narrator` (`exploration`, `science`, `industrial`) |
| 11 | **`Enceladus`** | `male` | `adult` | `medium_low` | Breathy | `breathy` | `soothing_calm` | `chancellor`, `spy`, `strategist` (`espionage`, `cold_war`, `ww1`, `diplomacy`) |
| 12 | **`Iapetus`** | `male` | `mature_elder` | `medium` | Clear | `warm_clear` | `steady_measured` | `british_officer`, `officer`, `strategist`, `scholar` (`ww1`, `ww2`, `diplomacy`) |
| 13 | **`Umbriel`** | `male` | `adult` | `medium_low` | Easy-going | `smooth` | `soothing_calm` | `spy`, `codebreaker`, `intelligence_officer` (`espionage`, `cold_war`, `ww2`) |
| 14 | **`Algieba`** | `male` | `mature_elder` | `medium_low` | Smooth | `smooth` | `soothing_calm` | `diplomat`, `ambassador`, `statesman` (`diplomacy`, `geopolitics`, `treaty`) |
| 15 | **`Despina`** | `female` | `adult` | `medium` | Smooth | `smooth` | `soothing_calm` | `queen`, `ambassador`, `empress` (`royal`, `medieval`, `diplomacy`) |
| 16 | **`Erinome`** | `female` | `adult` | `medium` | Clear | `crystalline` | `steady_measured` | `historian`, `codebreaker`, `analyst` (`documentary`, `infographic`, `ww2`) |
| 17 | **`Algenib`** | `male` | `mature_elder` | `low` | Gravelly | `gravelly` | `bold_theatrical` | `sergeant`, `soldier`, `pirate_captain` (`ww1`, `ww2`, `combat`, `naval`) |
| 18 | **`Rasalgethi`** | `male` | `mature_elder` | `medium` | Informative | `husky_textured` | `steady_measured` | `prime_minister`, `scholar`, `chronicler` (`ww2`, `ancient`, `diplomacy`) |
| 19 | **`Laomedeia`** | `female` | `young_adult` | `high` | Upbeat | `crystalline` | `upbeat_playful` | `shorts_host`, `announcer`, `courier` (`shorts`, `culture`, `victory`) |
| 20 | **`Achernar`** | `female` | `young_adult` | `medium_high` | Soft | `breathy` | `soothing_calm` | `memorial_narrator`, `nurse`, `letter_reader` (`ww1`, `ww2`, `humanitarian`) |
| 21 | **`Alnilam`** | `male` | `adult` | `medium_low` | Firm | `warm_clear` | `steady_measured` | `american_general`, `commander`, `officer` (`ww1`, `ww2`, `military`, `strategy`) |
| 22 | **`Schedar`** | `male` | `adult` | `medium` | Even | `warm_clear` | `steady_measured` | `history_narrator`, `narrator`, `documentary_narrator` (`shorts`, `documentary`, `geopolitics`) |
| 23 | **`Gacrux`** | `female` | `mature_elder` | `medium_low` | Mature | `husky_textured` | `steady_measured` | `pharaoh`, `empress`, `elder_stateswoman` (`ancient`, `empire`, `royal`) |
| 24 | **`Pulcherrima`** | `female` | `adult` | `medium_high` | Forward | `warm_clear` | `bold_theatrical` | `revolutionary`, `orator`, `rebel` (`revolution`, `geopolitics`, `shorts`) |
| 25 | **`Achird`** | `male` | `young_adult` | `medium` | Friendly | `warm_clear` | `breezy_natural` | `citizen`, `shorts_narrator`, `soldier` (`shorts`, `modern`, `documentary`) |
| 26 | **`Zubenelgenubi`** | `male` | `young_adult` | `medium_low` | Casual | `husky_textured` | `breezy_natural` | `rebel`, `partisan`, `scout` (`revolution`, `ww2`, `cold_war`) |
| 27 | **`Vindemiatrix`** | `female` | `mature_elder` | `medium_low` | Gentle | `smooth` | `soothing_calm` | `witness`, `archivist`, `elder_stateswoman` (`documentary`, `ww2`, `humanitarian`) |
| 28 | **`Sadachbia`** | `male` | `adult` | `medium_high` | Lively | `warm_clear` | `bold_theatrical` | `newsreel_announcer`, `broadcaster`, `herald` (`ww2`, `ww1`, `newsreel`, `shorts`) |
| 29 | **`Sadaltager`** | `male` | `mature_elder` | `medium_low` | Knowledgeable | `warm_clear` | `steady_measured` | `emperor`, `king`, `admiral`, `president` (`ancient`, `medieval`, `naval`, `ww2`) |
| 30 | **`Sulafat`** | `female` | `adult` | `medium` | Warm | `warm_clear` | `soothing_calm` | `documentary_narrator`, `historian`, `diplomat` (`documentary`, `diplomacy`, `culture`) |

---

## 3. All 34 Historical Character & Narrator Presets (`CHARACTER_VOICE_PRESET_CATALOG`)

Pass `--character <preset>` to `generate_audio.mjs tts` (or `Speaker:<preset>` in `dialogue`):

| `--character` Key | Mapped Voice | Gender / Age / Roughness | Default `--style` Direction | Themes |
| :--- | :--- | :--- | :--- | :--- |
| **`history_narrator`** | `Schedar` | `male` / `adult` / `warm_clear` | Crisp, authoritative, engaging historical documentary narrator with clear pacing and dramatic control | `shorts`, `documentary`, `geopolitics`, `ww1`, `ww2`, `cold_war`, `ancient` |
| **`shorts_narrator`** | `Fenrir` | `male` / `young_adult` / `warm_clear` | Fast-paced, energetic, punchy YouTube Shorts history explainer with sharp comedic and dramatic timing | `shorts`, `ww1`, `ww2`, `aviation`, `medieval`, `geopolitics` |
| **`documentary_narrator`** | `Charon` | `male` / `mature_elder` / `husky_textured` | Deep, resonant, unhurried documentary narrator with gravitas, authority, and sober historical weight | `documentary`, `ww1`, `ww2`, `cold_war`, `ancient`, `geopolitics` |
| **`narrator`** | `Schedar` | `male` / `adult` / `warm_clear` | Compatibility alias for `history_narrator` | `shorts`, `documentary`, `geopolitics`, `ww1`, `ww2` |
| **`british_officer`** | `Iapetus` | `male` / `mature_elder` / `warm_clear` | Crisp, composed British RP war-room intelligence officer delivering urgent decoded dispatches | `ww1`, `ww2`, `diplomacy`, `espionage`, `naval` |
| **`american_general`** | `Alnilam` | `male` / `adult` / `warm_clear` | Firm, decisive, commanding American general issuing strategic directives | `ww1`, `ww2`, `military`, `geopolitics`, `strategy` |
| **`diplomat`** | `Algieba` | `male` / `mature_elder` / `smooth` | Smooth, cultured, calculating foreign-ministry diplomat weighing alliances and secret proposals | `diplomacy`, `geopolitics`, `ww1`, `cold_war`, `treaty` |
| **`soldier`** | `Orus` | `male` / `adult` / `warm_clear` | Grounded, earnest frontline infantry soldier speaking with gritty realism and quiet resolve | `ww1`, `ww2`, `infantry`, `combat`, `military` |
| **`spy`** | `Umbriel` | `male` / `adult` / `smooth` | Hushed, guarded, ice-cool intelligence operative whispering intercepted ciphers | `espionage`, `cold_war`, `ww1`, `ww2`, `diplomacy` |
| **`newsreel_announcer`** | `Sadachbia` | `male` / `adult` / `warm_clear` | Punchy, booming 1940s mid-Atlantic newsreel announcer delivering urgent wartime headlines | `ww1`, `ww2`, `aviation`, `newsreel`, `shorts` |
| **`emperor`** | `Sadaltager` | `male` / `mature_elder` / `warm_clear` | Commanding, imperial, towering sovereign speaking with grand dynastic authority | `ancient`, `empire`, `royal`, `medieval` |
| **`revolutionary`** | `Pulcherrima` | `female` / `adult` / `warm_clear` | Fiery, impassioned, theatrical revolutionary orator rallying crowds | `revolution`, `geopolitics`, `modern`, `shorts` |
| **`historian`** | `Erinome` | `female` / `adult` / `crystalline` | Articulate, analytical archival historian unpacking troop numbers, maps, and cause-and-effect | `documentary`, `infographic`, `geopolitics`, `ww2`, `cold_war` |
| **`commander`** | `Alnilam` | `male` / `adult` / `warm_clear` | Resolute, tactical battlefield commander giving sharp operational orders over map tables | `ww1`, `ww2`, `military`, `strategy`, `aviation` |
| **`pilot`** | `Fenrir` | `male` / `young_adult` / `warm_clear` | Sharp, high-adrenaline bomber/fighter pilot calling flight headings over radial engine noise | `aviation`, `ww2`, `airlift`, `shorts` |
| **`admiral`** | `Sadaltager` | `male` / `mature_elder` / `warm_clear` | Authoritative, steady naval fleet admiral commanding Atlantic convoys and blockades | `naval`, `ww1`, `ww2`, `empire`, `strategy` |
| **`war_correspondent`** | `Kore` | `female` / `young_adult` / `warm_clear` | Crisp, urgent frontline war correspondent filing live radio dispatches under pressure | `ww2`, `ww1`, `cold_war`, `shorts`, `documentary` |
| **`king`** | `Sadaltager` | `male` / `mature_elder` / `warm_clear` | Regal, noble, steady medieval or constitutional monarch | `medieval`, `royal`, `ww1`, `ww2`, `ancient` |
| **`queen`** | `Despina` | `female` / `adult` / `smooth` | Poised, sovereign, dignified reigning queen delivering royal decrees | `royal`, `medieval`, `diplomacy`, `empire` |
| **`prime_minister`** | `Rasalgethi` | `male` / `mature_elder` / `husky_textured` | Rousing, gravelly-textured parliamentary prime minister delivering defiant wartime oratory | `ww2`, `ww1`, `diplomacy`, `geopolitics`, `documentary` |
| **`senator`** | `Orus` | `male` / `adult` / `warm_clear` | Measured, persuasive legislative senator debating war resolutions and foreign treaties | `geopolitics`, `ww1`, `ancient`, `diplomacy` |
| **`scholar`** | `Rasalgethi` | `male` / `mature_elder` / `husky_textured` | Inquisitive, learned classical scholar recounting ancient manuscripts and maps | `ancient`, `medieval`, `renaissance`, `documentary` |
| **`explorer`** | `Autonoe` | `female` / `adult` / `crystalline` | Spirited, observant age-of-discovery explorer recounting uncharted seas | `exploration`, `naval`, `renaissance`, `shorts` |
| **`navigator`** | `Callirrhoe` | `female` / `young_adult` / `smooth` | Steady, clear maritime navigator reading compass bearings and sea charts | `naval`, `exploration`, `aviation`, `map` |
| **`rebel`** | `Zubenelgenubi` | `male` / `young_adult` / `husky_textured` | Gritty, defiant resistance fighter or partisan speaking with raw urgency | `ww2`, `revolution`, `cold_war`, `shorts` |
| **`herald`** | `Puck` | `male` / `child_youth` / `warm_clear` | Projecting, theatrical medieval royal herald proclaiming decrees | `medieval`, `ancient`, `royal`, `shorts` |
| **`sergeant`** | `Algenib` | `male` / `mature_elder` / `gravelly` | Gruff, gravelly veteran drill sergeant barking orders in trenches and barracks | `ww1`, `ww2`, `combat`, `infantry` |
| **`general`** | `Charon` | `male` / `mature_elder` / `husky_textured` | Deep, stoic theater general analyzing encirclements, logistics, and casualties | `ww1`, `ww2`, `strategy`, `documentary` |
| **`knight`** | `Fenrir` | `male` / `young_adult` / `warm_clear` | Bold, chivalrous medieval knight rallying men-at-arms | `medieval`, `combat`, `royal` |
| **`president`** | `Sadaltager` | `male` / `mature_elder` / `warm_clear` | Grave, measured presidential head-of-state addressing the nation during a crisis | `ww1`, `ww2`, `cold_war`, `geopolitics`, `diplomacy` |
| **`chancellor`** | `Enceladus` | `male` / `adult` / `breathy` | Calculating, low, cold realpolitik chancellor weighing secret cables | `ww1`, `ww2`, `geopolitics`, `diplomacy`, `espionage` |
| **`codebreaker`** | `Erinome` | `female` / `adult` / `crystalline` | Focused, sharp cryptanalyst cracking intercepted diplomatic or naval ciphers | `ww1`, `ww2`, `espionage`, `communications` |
| **`ambassador`** | `Despina` | `female` / `adult` / `smooth` | Poised, formal embassy envoy delivering ultimatums and peace terms | `diplomacy`, `geopolitics`, `treaty`, `cold_war` |
| **`pharaoh`** | `Gacrux` | `female` / `mature_elder` / `husky_textured` | Resonant, timeless ancient ruler speaking with ceremonial majesty | `ancient`, `empire`, `royal` |
