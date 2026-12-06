import type { PropKind } from '../../engine/schema';
import type { ColorToken } from '../../theme/tokens';

export interface PropRenderOptions {
  kind: PropKind;
  /** Display text for stamp_banner ('WAR!', 'LEFT WEEKS AGO') or stat_counter ('28,000') */
  text?: string;
  /** Sub-style variant ('red_stamp' | 'white_pill' for stamp_banner; 'allied' | 'axis' for vehicles) */
  variant?: string;
  color?: ColorToken | string;
  secondaryColor?: ColorToken | string;
  flagCode?: string;
  frameIndex?: number;
  fps?: number;
  id?: string;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  flipX?: boolean;
  opacity?: number;
}
