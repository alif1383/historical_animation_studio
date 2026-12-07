import { describe, expect, it } from 'vitest';
import { applyEasing, evaluateClock } from '../src/engine/clock';
import {
  evaluateActiveAct,
  evaluateActiveSubtitles,
  evaluateCameraTrack,
  evaluateSceneAtTime,
  interpolateKeyframes,
} from '../src/engine/timeline';
import { TOKENS } from '../src/theme/tokens';
import { WARSAW_AIRLIFT_1944_SCENE, ZIMMERMANN_TELEGRAM_SCENE } from '../src/scenes';

describe('Timeline & Smooth 30 FPS / 8 FPS Mouth Clock', () => {
  it('defaults to 30 FPS playback clock and 8 FPS stepped mouth cadence', () => {
    expect(TOKENS.timing.fps).toBe(30);
    expect(TOKENS.timing.mouthFps).toBe(8);

    const c0 = evaluateClock(0);
    expect(c0.frameIndex).toBe(0);
    expect(c0.mouthFrameIndex).toBe(0);
    expect(c0.fps).toBe(30);

    const cMid = evaluateClock(0.5);
    expect(cMid.frameIndex).toBe(15);
    expect(cMid.mouthFrameIndex).toBe(4);

    // 8 FPS mouth steps every 0.125s
    expect(evaluateClock(0.12).mouthFrameIndex).toBe(0);
    expect(evaluateClock(0.13).mouthFrameIndex).toBe(1);
    expect(evaluateClock(1.0).mouthFrameIndex).toBe(8);

    // Clamping to duration
    const clamped = evaluateClock(99, 30, 24);
    expect(clamped.rawTimeSec).toBe(24);
    expect(clamped.frameIndex).toBe(720);
  });

  it('evaluates easing curves and hold:true snappy cuts', () => {
    expect(applyEasing(0, 'easeOutCubic')).toBe(0);
    expect(applyEasing(1, 'easeOutCubic')).toBe(1);
    expect(applyEasing(0.5, 'easeOutCubic')).toBeGreaterThan(0.5);
    expect(applyEasing(0.5, 'easeInOutCubic')).toBeCloseTo(0.5, 4);
    expect(applyEasing(0.7, 'easeOutBack')).toBeGreaterThan(1);

    const held = interpolateKeyframes(
      [
        { time: 0, x: 10, hold: true },
        { time: 2, x: 110 },
      ],
      1.9,
      ['x']
    );
    expect(held.x).toBe(10);

    const cut = interpolateKeyframes(
      [
        { time: 0, x: 10, hold: true },
        { time: 2, x: 110 },
      ],
      2.0,
      ['x']
    );
    expect(cut.x).toBe(110);

    const eased = interpolateKeyframes(
      [
        { time: 0, x: 0, easing: 'linear' },
        { time: 2, x: 200 },
      ],
      1.0,
      ['x']
    );
    expect(eased.x).toBe(100);
  });

  it('evaluates active acts, subtitles, camera track, and scene keyframes for both showcase scenes', () => {
    expect(ZIMMERMANN_TELEGRAM_SCENE.durationSec).toBe(31.6);
    expect(WARSAW_AIRLIFT_1944_SCENE.durationSec).toBe(34.8);

    const act1 = evaluateActiveAct(ZIMMERMANN_TELEGRAM_SCENE.acts, 3.0);
    expect(act1?.dateLabel).toBe('MARCH 1916 - FEB 1917');

    const act3 = evaluateActiveAct(ZIMMERMANN_TELEGRAM_SCENE.acts, 26.0);
    expect(act3?.dateLabel).toBe('APRIL 6, 1917');

    const subs = evaluateActiveSubtitles(ZIMMERMANN_TELEGRAM_SCENE.subtitles, 6.2);
    expect(subs.map((s) => s.text)).toEqual(['PULLED']);

    const cam = evaluateCameraTrack(
      [
        { time: 0, x: 0, y: 0, zoom: 1, easing: 'linear' },
        { time: 2, x: 40, y: -20, zoom: 1.5 },
      ],
      1.0,
      540,
      960
    );
    expect(cam.zoom).toBeCloseTo(1.25, 2);
    expect(cam.transform).toContain('scale(1.25)');

    // Zimmermann Telegram Beat 1 -> Beat 2 cut at 8.0s, strict 8 FPS mouth-sync on british-officer
    const zBeat1 = evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 5.0);
    expect(zBeat1.nodes['map-border'].visible).toBe(true);
    expect(zBeat1.nodes['banner-left-weeks'].visible).toBe(true);
    expect(zBeat1.nodes['british-officer'].visible).toBe(false);

    const zBeat2Narrator = evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 11.0);
    expect(zBeat2Narrator.nodes['map-border'].visible).toBe(false);
    expect(zBeat2Narrator.nodes['bg-london-warroom'].visible).toBe(true);
    expect(zBeat2Narrator.nodes['british-officer'].visible).toBe(true);
    expect(zBeat2Narrator.nodes['british-officer'].isSpeaking).toBe(false);
    expect(zBeat2Narrator.nodes['british-officer'].speechText).toBeUndefined();

    const zBeat2Officer = evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 15.0);
    expect(zBeat2Officer.nodes['british-officer'].isSpeaking).toBe(true);
    expect(zBeat2Officer.nodes['british-officer'].speechText).toBeUndefined();

    const zBeat2Sprint = evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 8.9);
    expect(zBeat2Sprint.nodes['british-officer'].x).toBeGreaterThan(-110);
    expect(zBeat2Sprint.nodes['british-officer'].x).toBeLessThan(165);
    expect(zBeat2Sprint.nodes['british-officer'].facingAngle).toBe('side_right');
    expect(zBeat2Sprint.nodes['british-officer'].armPose).toBe('running_pump');
    expect(zBeat2Sprint.nodes['british-boss'].facingAngle).toBe('three_quarter_left');
    expect(zBeat2Sprint.nodes['british-boss'].expression).toBe('squint_suspicious');
    expect(zBeat2Sprint.nodes['british-boss'].rightArmPose).toBe('head_scratch');

    const zBeat2Comedy = evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 17.8);
    expect(zBeat2Comedy.nodes['british-boss'].expression).toBe('deadpan_squint');
    expect(zBeat2Comedy.nodes['british-boss'].rightArmPose).toBe('facepalm');
    expect(zBeat2Comedy.nodes['british-boss'].headTilt).toBe(-10);
    expect(zBeat2Comedy.camera.zoom).toBeCloseTo(1.72, 2);

    const zBeat2PostOfficer = evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 20.7);
    expect(zBeat2PostOfficer.nodes['british-officer'].isSpeaking).toBe(false);
    expect(zBeat2PostOfficer.nodes['british-officer'].speechText).toBeUndefined();

    // Warsaw Airlift 1944 Beat 1 strict 8 FPS mouth-sync + Beat 2 + Beat 3
    const wBeat1Narrator = evaluateSceneAtTime(WARSAW_AIRLIFT_1944_SCENE, 5.0);
    expect(wBeat1Narrator.nodes['polish-squad'].visible).toBe(true);
    expect(wBeat1Narrator.nodes['polish-squad'].scale).toBeGreaterThanOrEqual(2.5);
    expect(wBeat1Narrator.nodes['polish-squad'].isSpeaking).toBe(false);
    expect(wBeat1Narrator.nodes['polish-squad'].speechText).toBeUndefined();

    const wBeat1Soldier = evaluateSceneAtTime(WARSAW_AIRLIFT_1944_SCENE, 10.5);
    expect(wBeat1Soldier.nodes['polish-squad'].isSpeaking).toBe(true);
    expect(wBeat1Soldier.nodes['polish-squad'].speechText).toBeUndefined();

    const wBeat1PostSoldier = evaluateSceneAtTime(WARSAW_AIRLIFT_1944_SCENE, 14.5);
    expect(wBeat1PostSoldier.nodes['polish-squad'].isSpeaking).toBe(false);
    expect(wBeat1PostSoldier.nodes['polish-squad'].speechText).toBeUndefined();

    const wBeat2 = evaluateSceneAtTime(WARSAW_AIRLIFT_1944_SCENE, 19.0);
    expect(wBeat2.nodes['bg-infographic'].visible).toBe(true);
    expect(wBeat2.nodes['stat-28k'].visible).toBe(true);
    expect(wBeat2.nodes['stat-40k'].visible).toBe(true);

    const wBeat3 = evaluateSceneAtTime(WARSAW_AIRLIFT_1944_SCENE, 32.0);
    expect(wBeat3.dateLabel).toBe('AUGUST 1944');
    expect(wBeat3.nodes['map-europe-airlift'].visible).toBe(true);
    expect(
      wBeat3.nodes['map-europe-airlift'].arrowProgressById?.['airlift-britain']
    ).toBeGreaterThan(0.7);
  });

  it('forward-merges censoredImpact across character timeline keyframes', () => {
    const mockScene = {
      ...ZIMMERMANN_TELEGRAM_SCENE,
      id: 'censor-timeline-test',
      durationSec: 6,
      nodes: [
        {
          id: 'hero',
          type: 'character' as const,
          kind: 'soldier' as const,
          state: 'idle' as const,
          censoredImpact: 'none' as const,
          zIndex: 5,
          x: 270,
          y: 700,
        },
      ],
      timeline: [
        {
          nodeId: 'hero',
          keyframes: [
            { time: 0, censoredImpact: 'none' as const, hold: true },
            { time: 2, censoredImpact: 'head_blur' as const, hold: true },
            { time: 4, censoredImpact: 'torso_blur' as const, hold: true },
          ],
        },
      ],
    };

    expect(evaluateSceneAtTime(mockScene, 1.0).nodes['hero'].censoredImpact).toBe('none');
    expect(evaluateSceneAtTime(mockScene, 2.5).nodes['hero'].censoredImpact).toBe('head_blur');
    expect(evaluateSceneAtTime(mockScene, 4.5).nodes['hero'].censoredImpact).toBe('torso_blur');
  });

  it('stops running/marching locomotion at or just before arrival without explicit arrival state overrides', () => {
    const runnerScene = {
      ...ZIMMERMANN_TELEGRAM_SCENE,
      id: 'runner-arrival-test',
      durationSec: 4,
      nodes: [
        {
          id: 'runner',
          type: 'character' as const,
          kind: 'soldier' as const,
          state: 'marching' as const,
          armPose: 'running_pump' as const,
          zIndex: 5,
          x: -100,
          y: 780,
        },
      ],
      timeline: [
        {
          nodeId: 'runner',
          keyframes: [
            {
              time: 0,
              x: -100,
              state: 'marching' as const,
              armPose: 'running_pump' as const,
              easing: 'easeOutCubic' as const,
            },
            {
              time: 2.0,
              x: 270,
              hold: true,
            },
          ],
        },
      ],
    };

    const midSprint = evaluateSceneAtTime(runnerScene, 0.8);
    expect(midSprint.nodes['runner'].state).toBe('marching');
    expect(midSprint.nodes['runner'].armPose).toBe('running_pump');

    for (const arrivalT of [1.95, 2.0, 3.0]) {
      const arrived = evaluateSceneAtTime(runnerScene, arrivalT);
      expect(arrived.nodes['runner'].state, `state at t=${arrivalT}`).toBe('idle');
      expect(arrived.nodes['runner'].armPose, `armPose at t=${arrivalT}`).toBe('relaxed');
    }

    // Verify british-officer in ZIMMERMANN_TELEGRAM_SCENE stops running_pump at arrival (t=9.8)
    expect(evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 8.9).nodes['british-officer'].armPose).toBe(
      'running_pump'
    );
    expect(evaluateSceneAtTime(ZIMMERMANN_TELEGRAM_SCENE, 9.8).nodes['british-officer'].armPose).not.toBe(
      'running_pump'
    );
  });
});
