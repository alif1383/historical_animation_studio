import { TOKENS, svgUrl } from '../theme/tokens';
import { applyEasing } from './clock';
import { renderEngineDefs } from './filters';
import type { SceneDefinition, SceneNode, WatermarkConfig } from './schema';
import { escapeXml, round2, svgEl, svgTransform } from './svgUtils';
import {
  EvaluatedNodeState,
  EvaluatedSceneFrame,
  evaluateSceneAtTime,
} from './timeline';
import { renderMapLayer } from '../map';
import {
  getCharacterSpeechAnchor,
  renderAnnotation,
  renderBackdrop,
  renderCharacter,
  renderProp,
  renderSpeechBubble,
} from '../assets';

export interface RenderSceneOptions {
  /** Toggle #map-relief shaded topographic relief on map nodes (default: true) */
  enableMapRelief?: boolean;
  /** Optional Shorts safe-zone debug guide overlay inside the SVG (default: false) */
  showSafeZoneOverlay?: boolean;
  /** Optional watermark override (string shorthand, config object, or false to disable) */
  watermark?: WatermarkConfig | string | false;
  /** Optional clock evaluation FPS override (e.g., 37.5 for judder-free 1.25x export at 30fps) */
  fpsOverride?: number;
}

export interface RenderedSceneOutput {
  svg: string;
  frame: EvaluatedSceneFrame;
}

function renderSingleNonMapNode(
  node: Exclude<SceneNode, { type: 'map' }>,
  state: EvaluatedNodeState,
  frame: EvaluatedSceneFrame,
  width: number,
  height: number
): string {
  switch (node.type) {
    case 'backdrop': {
      return renderBackdrop({
        kind: node.kind,
        width,
        height,
        primaryColor: node.primaryColor,
        secondaryColor: node.secondaryColor,
        wallFlagCode: node.wallFlagCode,
        wallLabel: node.wallLabel,
        showMoon: node.showMoon,
        showEnvelopes: node.showEnvelopes,
      });
    }
    case 'character': {
      return renderCharacter({
        kind: node.kind,
        state: state.state ?? node.state,
        expression: state.expression ?? node.expression,
        facingAngle: state.facingAngle ?? node.facingAngle,
        armPose: state.armPose ?? node.armPose,
        leftArmPose: state.leftArmPose ?? node.leftArmPose,
        rightArmPose: state.rightArmPose ?? node.rightArmPose,
        headTilt: state.headTilt ?? node.headTilt,
        censoredImpact: state.censoredImpact ?? node.censoredImpact,
        frameIndex: frame.clock.frameIndex,
        mouthFrameIndex: frame.clock.mouthFrameIndex,
        fps: frame.clock.fps,
        flagCode: node.flagCode,
        uniformColor: node.uniformColor,
        helmetStyle: node.helmetStyle,
        squadCount: node.squadCount,
        comparisonSoldier: node.comparisonSoldier,
        glasses: node.glasses,
        mustache: node.mustache,
        hairStyle: node.hairStyle,
        hairColor: node.hairColor,
        tieColor: node.tieColor,
        isSpeaking: state.isSpeaking,
      });
    }
    case 'prop': {
      return renderProp({
        kind: node.kind,
        text: state.text ?? node.text,
        variant: node.variant,
        color: node.color,
        secondaryColor: node.secondaryColor,
        flagCode: node.flagCode,
        frameIndex: frame.clock.frameIndex,
        fps: frame.clock.fps,
      });
    }
    case 'annotation': {
      return renderAnnotation({
        text: state.text ?? node.text,
        dashedPath: node.dashedPath,
        color: node.color,
        fontSize: node.fontSize,
        bubbleStyle: state.bubbleStyle ?? node.bubbleStyle,
        tailDirection: state.tailDirection ?? node.tailDirection,
        bubbleFill: node.bubbleFill,
        anchorAtTailTip: node.anchorAtTailTip,
      });
    }
  }
}

function estimateSpeechBubbleSize(
  text: string,
  fontSize: number = TOKENS.typography.sizeBubble
): { boxW: number; boxH: number; halfW: number; tailH: number } {
  const lines = text.split('\n');
  let maxLineWidth = fontSize * 2;
  for (const line of lines) {
    let units = 0;
    for (const ch of Array.from(line)) {
      if (ch === 'W' || ch === 'M') {
        units += 0.98;
      } else if (/[A-Z0-9]/.test(ch)) {
        units += 0.74;
      } else if (/[ ilI!.,':;|]/.test(ch)) {
        units += 0.36;
      } else {
        units += 0.6;
      }
    }
    maxLineWidth = Math.max(maxLineWidth, units * fontSize);
  }
  const lineHeight = round2(fontSize * 1.26);
  const padX = Math.max(22, round2(fontSize * 1.3));
  const padY = Math.max(12, round2(fontSize * 0.65));
  const boxW = round2(Math.max(92, maxLineWidth + padX * 2));
  const boxH = round2(Math.max(40, lines.length * lineHeight + padY * 1.4));
  return { boxW, boxH, halfW: round2(boxW / 2), tailH: 16 };
}

function renderDateStampHud(
  dateLabel: string | undefined,
  width: number
): string {
  const clean = dateLabel?.trim();
  if (!clean) return '';

  const x = round2(width - 24);
  const y = round2(Math.max(48, TOKENS.safeZone.top - 48));

  return svgEl(
    'g',
    {
      id: 'hud-date-stamp',
      'data-hud': 'date-stamp',
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    [
      svgEl(
        'text',
        {
          x,
          y,
          'text-anchor': 'end',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': TOKENS.typography.sizeDateStamp,
          'font-weight': 900,
          'letter-spacing': '1.2',
          fill: TOKENS.colors.dateStampWhite,
          stroke: TOKENS.colors.dateStampStroke,
          'stroke-width': TOKENS.strokes.dateStampOutline,
          'stroke-linejoin': 'round',
          'paint-order': 'stroke fill',
        },
        escapeXml(clean.toUpperCase())
      ),
    ]
  );
}

function renderSubtitlesHud(
  frame: EvaluatedSceneFrame,
  width: number,
  height: number
): string {
  const cues = frame.activeSubtitles;
  if (!cues || cues.length === 0) return '';

  const centerX = round2(width / 2);
  const baseY = round2(height - TOKENS.safeZone.bottom - 26);
  const fontSize = TOKENS.typography.sizeSubtitle;
  const lineGap = round2(fontSize * 1.18);

  const renderedCues = cues.map((cue, idx) => {
    const text = cue.text.trim().toUpperCase();
    if (!text) return '';

    const popDur = cue.popDurationSec ?? 0.12;
    const elapsed = Math.max(0, frame.clock.quantizedTimeSec - cue.startTime);
    const popScale =
      popDur > 0 && elapsed < popDur
        ? round2(0.72 + 0.28 * applyEasing(elapsed / popDur, 'easeOutBack'))
        : 1;

    const cueY = round2(baseY - (cues.length - 1 - idx) * lineGap);
    const transform =
      popScale !== 1
        ? `translate(${centerX}, ${cueY}) scale(${popScale})`
        : `translate(${centerX}, ${cueY})`;

    const lines = text.split('\n');
    const textEls = lines.map((line, lIdx) => {
      const dy = round2((lIdx - (lines.length - 1)) * lineGap);
      return svgEl(
        'text',
        {
          x: 0,
          y: dy,
          'text-anchor': 'middle',
          'font-family': TOKENS.typography.fontFamilyDisplay,
          'font-size': fontSize,
          'font-weight': 900,
          'font-style': 'italic',
          'letter-spacing': '0.8',
          fill: cue.color ?? TOKENS.colors.subtitleYellow,
          stroke: TOKENS.colors.subtitleStroke,
          'stroke-width': TOKENS.strokes.subtitleOutline,
          'stroke-linejoin': 'round',
          'paint-order': 'stroke fill',
        },
        escapeXml(line)
      );
    });

    return svgEl(
      'g',
      {
        id: cue.id ? `subtitle-${cue.id}` : `subtitle-${idx}`,
        transform,
      },
      textEls
    );
  });

  return svgEl(
    'g',
    {
      id: 'hud-subtitles',
      'data-hud': 'subtitles',
      filter: svgUrl(TOKENS.filters.ids.dropShadow),
    },
    renderedCues
  );
}

export function resolveWatermarkConfig(
  sceneWatermark: SceneDefinition['watermark'],
  optionWatermark: RenderSceneOptions['watermark']
): WatermarkConfig | null {
  const raw = optionWatermark !== undefined ? optionWatermark : sceneWatermark;
  if (!raw) return null;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    return trimmed ? { text: trimmed } : null;
  }
  if (raw.enabled === false) return null;
  const trimmed = raw.text?.trim() ?? '';
  return trimmed ? { ...raw, text: trimmed } : null;
}

function renderWatermarkHud(
  config: WatermarkConfig,
  width: number,
  height: number
): string {
  const wm = TOKENS.watermark;
  const position = config.position ?? wm.defaultPosition;
  const opacity = config.opacity ?? wm.defaultOpacity;
  const scale = config.scale ?? 1;
  const showBadge = config.showBadge ?? true;
  const textColor = config.textColor ?? TOKENS.colors.pureWhite;
  const badgeColor = config.badgeColor ?? wm.badgeFill;
  const fontSize = wm.fontSize;
  const subtext = config.subtext?.trim();

  const mainTextWidth = round2(
    Math.max(40, Array.from(config.text).length * fontSize * 0.56)
  );
  const subTextWidth = subtext
    ? round2(Array.from(subtext).length * wm.subtextFontSize * 0.56)
    : 0;
  const contentW = Math.max(mainTextWidth, subTextWidth);
  const badgeW = round2(contentW + wm.paddingX * 2);
  const badgeH = round2(
    wm.paddingY * 2 + fontSize + (subtext ? wm.subtextFontSize + 3 : 0)
  );

  let anchorX = round2(width - (config.offsetRight ?? wm.insetRight));
  let anchorY = round2(height - (config.offsetBottom ?? wm.offsetFromBottom));
  let rectX = -badgeW;
  let rectY = -round2(badgeH / 2);
  let textX = -wm.paddingX;
  let textAnchor: 'start' | 'end' = 'end';

  if (position === 'bottom-left') {
    anchorX = wm.insetLeft;
    anchorY = round2(height - (config.offsetBottom ?? wm.offsetFromBottom));
    rectX = 0;
    rectY = -round2(badgeH / 2);
    textX = wm.paddingX;
    textAnchor = 'start';
  } else if (position === 'top-left') {
    anchorX = wm.insetLeft;
    anchorY = wm.offsetFromTop;
    rectX = 0;
    rectY = 0;
    textX = wm.paddingX;
    textAnchor = 'start';
  }

  const mainTextY = round2(rectY + wm.paddingY + fontSize * 0.84);
  const subTextY = round2(
    rectY + wm.paddingY + fontSize + 3 + wm.subtextFontSize * 0.82
  );

  const children: string[] = [];
  if (showBadge) {
    children.push(
      svgEl('rect', {
        x: rectX,
        y: rectY,
        width: badgeW,
        height: badgeH,
        rx: wm.borderRadius,
        fill: badgeColor,
        'fill-opacity': wm.badgeFillOpacity,
        stroke: wm.borderColor,
        'stroke-opacity': wm.borderOpacity,
        'stroke-width': 1,
      })
    );
  }
  children.push(
    svgEl(
      'text',
      {
        x: textX,
        y: mainTextY,
        'text-anchor': textAnchor,
        'font-family': TOKENS.typography.fontFamilyBody,
        'font-size': fontSize,
        'font-weight': 700,
        'letter-spacing': '0.4',
        fill: textColor,
      },
      escapeXml(config.text)
    )
  );
  if (subtext) {
    children.push(
      svgEl(
        'text',
        {
          x: textX,
          y: subTextY,
          'text-anchor': textAnchor,
          'font-family': TOKENS.typography.fontFamilyBody,
          'font-size': wm.subtextFontSize,
          'font-weight': 600,
          fill: textColor,
          opacity: 0.85,
        },
        escapeXml(subtext)
      )
    );
  }

  return svgEl(
    'g',
    {
      id: 'hud-watermark',
      'data-hud': 'watermark',
      'data-watermark-position': position,
      'data-watermark-text': config.text,
      opacity,
      transform: svgTransform({ x: anchorX, y: anchorY, scale }),
      filter: svgUrl(TOKENS.filters.ids.stickerShadow),
    },
    children
  );
}

function renderSafeZoneGuide(width: number, height: number): string {
  const sz = TOKENS.safeZone;
  const safeW = Math.max(0, width - sz.left - sz.right);
  const safeH = Math.max(0, height - sz.top - sz.bottom);

  return svgEl(
    'g',
    {
      id: 'hud-safe-zone',
      'data-hud': 'safe-zone',
      'pointer-events': 'none',
    },
    [
      svgEl('rect', {
        x: sz.left,
        y: sz.top,
        width: safeW,
        height: safeH,
        fill: 'none',
        stroke: '#38BDF8',
        'stroke-width': 1.5,
        'stroke-dasharray': '6 4',
        opacity: 0.75,
      }),
    ]
  );
}

/**
 * Evaluates the declarative SceneDefinition at `timeSec` (smooth 30 FPS clock + 8 FPS mouth cadence)
 * and renders the complete crisp vector SVG string:
 * 1. Backdrop layer
 * 2. Map layer (`renderMapLayer` with shaded relief)
 * 3. Characters, Props & Annotations sorted back-to-front by `zIndex`
 * 4. Speech / Thought bubbles above characters
 * 5. Top-right Date/Era Stamp (`dateLabel`)
 * 6. Bottom-center Kinetic Shorts Subtitles (`subtitles`)
 */
export function evaluateAndRenderScene(
  scene: SceneDefinition,
  timeSec: number,
  options: RenderSceneOptions = {}
): RenderedSceneOutput {
  const enableMapRelief = options.enableMapRelief ?? true;
  const showSafeZoneOverlay = options.showSafeZoneOverlay ?? false;
  const fps =
    options.fpsOverride && options.fpsOverride > 0
      ? options.fpsOverride
      : (scene.fps ?? TOKENS.timing.fps);

  const frame = evaluateSceneAtTime(scene, timeSec, fps);
  const width = scene.width ?? TOKENS.canvas.width;
  const height = scene.height ?? TOKENS.canvas.height;

  const sortedNodes = [...scene.nodes].sort((a, b) => a.zIndex - b.zIndex);

  const renderedNodeGroups: string[] = [];
  const renderedSpeechBubbles: string[] = [];

  for (const node of sortedNodes) {
    const nodeState = frame.nodes[node.id];
    if (!nodeState || !nodeState.visible || nodeState.opacity <= 0) {
      continue;
    }

    if (node.type === 'map') {
      const effectiveMapNode =
        enableMapRelief || node.shadedRelief === false
          ? node
          : { ...node, shadedRelief: false };
      renderedNodeGroups.push(
        renderMapLayer(effectiveMapNode, nodeState, {
          width,
          height,
          mouthFrameIndex: frame.clock.mouthFrameIndex,
          timeSec: frame.clock.rawTimeSec,
        })
      );
      continue;
    }

    const innerMarkup = renderSingleNonMapNode(
      node,
      nodeState,
      frame,
      width,
      height
    );

    const transform =
      node.type === 'backdrop' &&
      nodeState.x === 0 &&
      nodeState.y === 0 &&
      nodeState.rotate === 0 &&
      nodeState.scale === 1 &&
      !nodeState.flipX
        ? undefined
        : nodeState.transform || undefined;

    renderedNodeGroups.push(
      svgEl(
        'g',
        {
          id: `node-${node.id}`,
          'data-node-type': node.type,
          transform,
          opacity: nodeState.opacity < 1 ? nodeState.opacity : undefined,
        },
        innerMarkup
      )
    );

    if (node.type === 'character') {
      const speechText = (nodeState.speechText ?? node.speechText ?? '').trim();
      if (speechText.length > 0) {
        const anchor = getCharacterSpeechAnchor(node.kind, {
          state: nodeState.state ?? node.state,
          helmetStyle: node.helmetStyle,
          squadCount: node.squadCount,
        });
        const rawHeadX = round2(
          nodeState.x +
            (nodeState.flipX ? -anchor.x : anchor.x) * nodeState.scale
        );
        const rawHeadY = round2(nodeState.y + anchor.y * nodeState.scale);
        const speechStyle =
          nodeState.speechStyle ?? node.speechStyle ?? 'speech';
        const speechTail =
          nodeState.speechTail ?? node.speechTail ?? 'bottom-center';

        const bubbleMargin = speechStyle === 'thought' ? 20 : 16;
        const { boxH, halfW, tailH } = estimateSpeechBubbleSize(
          speechText,
          TOKENS.typography.sizeBubble
        );
        const minBubbleX = round2(bubbleMargin + halfW);
        const maxBubbleX = round2(width - bubbleMargin - halfW);
        const headX =
          minBubbleX <= maxBubbleX
            ? round2(Math.max(minBubbleX, Math.min(maxBubbleX, rawHeadX)))
            : round2(width / 2);
        const minBubbleY = round2(boxH + tailH + bubbleMargin);
        const maxBubbleY = round2(height - bubbleMargin);
        const headY =
          minBubbleY <= maxBubbleY
            ? round2(Math.max(minBubbleY, Math.min(maxBubbleY, rawHeadY)))
            : rawHeadY;

        renderedSpeechBubbles.push(
          svgEl(
            'g',
            {
              id: `speech-${node.id}`,
              'data-character-speech': node.id,
              opacity: nodeState.opacity < 1 ? nodeState.opacity : undefined,
              transform: svgTransform({}),
            },
            renderSpeechBubble({
              x: headX,
              y: headY,
              text: speechText,
              bubbleStyle: speechStyle,
              tailDirection: speechTail,
              anchorAtTailTip: true,
            })
          )
        );
      }
    }
  }

  const defsMarkup = renderEngineDefs();

  const stageBase = svgEl('rect', {
    id: 'stage-base',
    x: 0,
    y: 0,
    width,
    height,
    fill: TOKENS.colors.slateDeep,
  });

  const cameraRig = svgEl(
    'g',
    {
      id: 'camera-rig',
      transform: frame.camera.transform || undefined,
    },
    [...renderedNodeGroups, ...renderedSpeechBubbles]
  );

  const watermarkConfig = resolveWatermarkConfig(
    scene.watermark,
    options.watermark
  );

  const hudLayer = svgEl(
    'g',
    {
      id: 'layer-hud',
      'data-layer': 'hud',
    },
    [
      renderDateStampHud(frame.dateLabel, width),
      renderSubtitlesHud(frame, width, height),
      watermarkConfig ? renderWatermarkHud(watermarkConfig, width, height) : '',
      showSafeZoneOverlay ? renderSafeZoneGuide(width, height) : '',
    ]
  );

  const svg = svgEl(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      width,
      height,
      viewBox: `0 0 ${width} ${height}`,
      'data-frame': frame.clock.frameIndex,
      'data-mouth-frame': frame.clock.mouthFrameIndex,
      'data-quantized-time': frame.clock.quantizedTimeSec,
      'data-date-label': frame.dateLabel ?? '',
    },
    [defsMarkup, stageBase, cameraRig, hudLayer]
  );

  return { svg, frame };
}

/**
 * Convenience wrapper returning the rendered SVG string for `(scene, timeSec, options)`.
 */
export function renderSceneToSvg(
  scene: SceneDefinition,
  timeSec: number,
  options: RenderSceneOptions = {}
): string {
  return evaluateAndRenderScene(scene, timeSec, options).svg;
}
