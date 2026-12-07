import { describe, expect, it } from 'vitest';
import { renderCharacter, renderProp } from '../src/assets';
import { renderEngineDefs } from '../src/engine/filters';
import { evaluateAndRenderScene, renderSceneToSvg } from '../src/engine/renderer';
import { svgAttrs } from '../src/engine/svgUtils';
import type {
  ArmPose,
  CensorPatchVariant,
  CensoredImpactKind,
  CharacterExpression,
  FacingAngle,
} from '../src/engine/schema';
import { WARSAW_AIRLIFT_1944_SCENE, ZIMMERMANN_TELEGRAM_SCENE } from '../src/scenes';
import { TOKENS } from '../src/theme/tokens';

describe('Crisp Vector 9:16 Renderer & Showcase Scenes', () => {
  it('enforces vertical 9:16 default canvas (540x960) and zero crayon or paper filters', () => {
    expect(TOKENS.canvas.width).toBe(540);
    expect(TOKENS.canvas.height).toBe(960);
    expect(TOKENS.canvas.aspectRatio).toBe('9 / 16');

    const defs = renderEngineDefs();
    expect(defs).toContain('id="map-relief"');
    expect(defs).toContain('feTurbulence');
    expect(defs).toContain('feDiffuseLighting');
    expect(defs).toContain('azimuth="315"');
    expect(defs).toContain('elevation="48"');
    expect(defs).toContain('id="drop-shadow"');
    expect(defs).toContain('id="sticker-shadow"');
    expect(defs).toContain('id="censor-blur"');
    expect(defs).toContain('feGaussianBlur');
    expect(defs).toContain('stdDeviation="6.5"');
    expect(defs.toLowerCase()).not.toContain('crayon');
    expect(defs.toLowerCase()).not.toContain('paper');
    expect(defs.toLowerCase()).not.toContain('book-frame');
  });

  it('renders Date/Era stamps, kinetic yellow #FFD426 subtitles, and optional safe-zone guide', () => {
    const out = evaluateAndRenderScene(ZIMMERMANN_TELEGRAM_SCENE, 6.2, {
      showSafeZoneOverlay: true,
    });
    expect(out.svg).toContain('width="540"');
    expect(out.svg).toContain('height="960"');
    expect(out.svg).toContain('viewBox="0 0 540 960"');
    expect(out.svg).toContain('id="hud-date-stamp"');
    expect(out.svg).toContain('MARCH 1916 - FEB 1917');
    expect(out.svg).toContain('id="hud-subtitles"');
    expect(out.svg).toContain('fill="#FFD426"');
    expect(out.svg).toContain('PULLED');
    expect(out.svg).toContain('id="hud-safe-zone"');
  });

  it('renders all 3 beats of zimmermann-telegram cleanly without storybook artifacts', () => {
    const beat1 = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 6.2);
    expect(beat1).toContain('COLUMBUS, N.M.');
    expect(beat1).toContain('LEFT WEEKS AGO');
    expect(beat1).toContain('MARCH 1916 - FEB 1917');
    expect(beat1.toLowerCase()).not.toContain('crayon');

    const beat2Narrator = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 11.0);
    expect(beat2Narrator).toContain('LONDON');
    expect(beat2Narrator).toContain('BRITISH');
    expect(beat2Narrator).not.toContain('INVADE THE U.S.!');

    const beat2Officer = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 15.0);
    expect(beat2Officer).toContain('INVADE THE U.S.!');
    expect(beat2Officer).not.toContain('data-character-speech');
    expect(beat2Officer).not.toContain('data-bubble');

    const beat2Comedy = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 17.8);
    expect(beat2Comedy).toContain('british-boss');
    expect(beat2Comedy).not.toContain('data-character-speech');

    const beat3 = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 28.5);
    expect(beat3).toContain('APRIL 6, 1917');
    expect(beat3).toContain('GERMANY');
    expect(beat3).toContain('WAR!');
  });

  it('renders all 3 beats of warsaw-airlift-1944 cleanly across key timestamps without overhead speech bubbles', () => {
    const beat1Narrator = renderSceneToSvg(WARSAW_AIRLIFT_1944_SCENE, 7.0);
    expect(beat1Narrator).toContain('ARMY');
    expect(beat1Narrator).not.toContain('HOLD WARSAW');
    expect(beat1Narrator).not.toContain('data-character-speech');

    const beat1Soldier = renderSceneToSvg(WARSAW_AIRLIFT_1944_SCENE, 10.5);
    expect(beat1Soldier).toContain('HOLD WARSAW');
    expect(beat1Soldier).not.toContain('data-character-speech');
    expect(beat1Soldier).not.toContain('data-bubble');

    const beat2 = renderSceneToSvg(WARSAW_AIRLIFT_1944_SCENE, 19.0);
    expect(beat2).toContain('28,000');
    expect(beat2).toContain('40,000');
    expect(beat2).toContain('GERMAN GARRISON');

    const beat3 = renderSceneToSvg(WARSAW_AIRLIFT_1944_SCENE, 32.0);
    expect(beat3).toContain('AUGUST 1944');
    expect(beat3).toContain('BRITAIN');
    expect(beat3).toContain('ITALY BASES');
    expect(beat3).toContain('WARSAW');
    expect(beat3).toContain('WANTED');
    expect(beat3).toContain('data-traveler="bomber_plane"');

    // Sweep every beat of both scenes: zero character speech bubbles, kinetic #FFD426 subtitles active
    for (const t of [1.0, 6.2, 8.9, 11.0, 15.2, 17.8, 22.0, 28.5]) {
      const svg = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, t);
      expect(svg).not.toContain('data-character-speech');
      expect(svg).toContain('data-hud="subtitles"');
      expect(svg).toContain('fill="#FFD426"');
    }
    for (const t of [1.0, 7.0, 10.5, 13.0, 16.0, 19.0, 23.0, 32.0]) {
      const svg = renderSceneToSvg(WARSAW_AIRLIFT_1944_SCENE, t);
      expect(svg).not.toContain('data-character-speech');
      expect(svg).toContain('data-hud="subtitles"');
      expect(svg).toContain('fill="#FFD426"');
    }
  });

  it('supports all 5 facingAngles, 14 curved armPoses, 14 expressions, and neck-pivot headTilt', () => {
    const angles: FacingAngle[] = [
      'front',
      'three_quarter_right',
      'three_quarter_left',
      'side_right',
      'side_left',
    ];
    for (const facingAngle of angles) {
      const svg = renderCharacter({
        kind: 'officer',
        state: 'talking',
        facingAngle,
        headTilt: 12,
        glasses: true,
        mustache: true,
        isSpeaking: true,
        mouthFrameIndex: 2,
      });
      expect(svg).toContain(`data-facing="${facingAngle}"`);
      expect(svg).toContain('rotate(12');
    }

    const poses: ArmPose[] = [
      'relaxed',
      'relaxed_out',
      'head_scratch',
      'chin_think',
      'hands_on_hips',
      'pointing_up',
      'pointing_forward',
      'frantic_wave',
      'holding_paper',
      'holding_rifle',
      'salute',
      'facepalm',
      'shrug',
      'running_pump',
    ];
    for (const armPose of poses) {
      const svg = renderCharacter({
        kind: 'officer',
        state: 'idle',
        leftArmPose: armPose,
        rightArmPose: armPose,
        frameIndex: 4,
      });
      expect(svg).toContain('data-part="arms"');
      expect(svg).toContain('<path');
    }

    const expressions: CharacterExpression[] = [
      'neutral',
      'angry',
      'worried',
      'determined',
      'shocked',
      'smug',
      'sad',
      'squint_suspicious',
      'deadpan_squint',
      'skeptical',
      'panic',
      'awkward_sweat',
      'excited',
      'facepalm_groan',
    ];
    for (const expression of expressions) {
      const svg = renderCharacter({
        kind: 'soldier',
        state: 'idle',
        expression,
        squadCount: 1,
        isSpeaking: false,
      });
      expect(svg).toContain('data-part="head"');
    }
  });

  it('advances mouth frame index across 8 FPS steps when characters speak', () => {
    const svgA = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 14.2);
    const svgB = renderSceneToSvg(ZIMMERMANN_TELEGRAM_SCENE, 14.35);
    expect(svgA).toContain('data-mouth-frame="113"');
    expect(svgB).toContain('data-mouth-frame="114"');
  });

  it('renders all 3 censor_patch prop variants and all 3 character censoredImpact modes', () => {
    const variants: CensorPatchVariant[] = ['blur_splat', 'mosaic_grid', 'censored_bar'];
    for (const variant of variants) {
      const propSvg = renderProp({
        kind: 'censor_patch',
        variant,
        text: variant === 'censored_bar' ? 'OOF!' : undefined,
      });
      expect(propSvg).toContain('data-prop="censor_patch"');
      expect(propSvg).toContain(`data-variant="${variant}"`);
    }
    expect(renderProp({ kind: 'censor_patch', variant: 'blur_splat' })).toContain('url(#censor-blur)');
    expect(renderProp({ kind: 'censor_patch', variant: 'censored_bar', text: 'BOOM!' })).toContain('BOOM!');

    const modes: Array<Exclude<CensoredImpactKind, 'none'>> = [
      'head_blur',
      'torso_blur',
      'mosaic_head',
    ];
    for (const mode of modes) {
      const charSvg = renderCharacter({
        kind: 'soldier',
        state: 'idle',
        expression: 'shocked',
        helmetStyle: 'brodie',
        flagCode: 'GBR',
        squadCount: 1,
        censoredImpact: mode,
      });
      expect(charSvg).toContain('data-part="censored-impact"');
      expect(charSvg).toContain(`data-censored-kind="${mode}"`);
      if (mode === 'head_blur' || mode === 'mosaic_head') {
        expect(charSvg).toContain('data-part="flying-headgear"');
      } else {
        expect(charSvg).toContain('data-part="head"');
        expect(charSvg).toContain('url(#censor-blur)');
      }
    }
  });

  it('XML-escapes &, <, >, and " in svgAttrs and full rendered SVGs', () => {
    const attrStr = svgAttrs({
      'data-label': '1839 · TEXAS & MEXICO <1> "ALAMO"',
      'data-num': 42,
      hidden: false,
    });
    expect(attrStr).toBe(
      'data-label="1839 · TEXAS &amp; MEXICO &lt;1&gt; &quot;ALAMO&quot;" data-num="42"'
    );

    const texasScene = {
      ...ZIMMERMANN_TELEGRAM_SCENE,
      id: 'texas-xml-test',
      dateLabel: '1839 · TEXAS & MEXICO',
      acts: [
        {
          id: 'act-1',
          title: 'Texas & Mexico',
          startTime: 0,
          endTime: 10,
          dateLabel: '1839 · TEXAS & MEXICO',
          caption: 'Texas & Mexico clash',
        },
      ],
      watermark: '@History & Maps <2026>',
    };

    const svg = renderSceneToSvg(texasScene, 1.0);
    expect(svg).toContain('data-date-label="1839 · TEXAS &amp; MEXICO"');
    expect(svg).toContain('data-watermark-text="@History &amp; Maps &lt;2026&gt;"');
    expect(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(svg)).toBe(false);
  });

  it('renders #hud-watermark in bottom-right by default with overrides and false disable', () => {
    const baseScene = {
      ...ZIMMERMANN_TELEGRAM_SCENE,
      watermark: '@HistoryShorts',
    };

    const defaultSvg = renderSceneToSvg(baseScene, 6.2);
    expect(defaultSvg).toContain('id="hud-watermark"');
    expect(defaultSvg).toContain('data-watermark-position="bottom-right"');
    expect(defaultSvg).toContain('data-watermark-text="@HistoryShorts"');
    expect(defaultSvg).toContain(`translate(${540 - TOKENS.watermark.insetRight}, ${960 - TOKENS.watermark.offsetFromBottom})`);
    expect(defaultSvg).toContain('@HistoryShorts');

    const objOverride = renderSceneToSvg(baseScene, 6.2, {
      watermark: {
        text: 'MapLore & Co',
        subtext: 'SHORTS',
        position: 'bottom-left',
        opacity: 0.9,
      },
    });
    expect(objOverride).toContain('data-watermark-position="bottom-left"');
    expect(objOverride).toContain('data-watermark-text="MapLore &amp; Co"');
    expect(objOverride).toContain('SHORTS');

    const disabledSvg = renderSceneToSvg(baseScene, 6.2, { watermark: false });
    expect(disabledSvg).not.toContain('id="hud-watermark"');
  });
});
