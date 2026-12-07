import type { CensorPatchVariant, PropKind } from '../../engine/schema';
import type { ColorToken } from '../../theme/tokens';

export interface PropRenderOptions {
  kind: PropKind;
  /** Display text for stamp_banner ('WAR!', 'LEFT WEEKS AGO'), stat_counter ('28,000'), or censor_patch ('CENSORED') */
  text?: string;
  /** Sub-style variant ('red_stamp' | 'white_pill' for stamp_banner; 'blur_splat' | 'mosaic_grid' | 'censored_bar' for censor_patch; 'allied' | 'axis' for vehicles) */
  variant?: CensorPatchVariant | string;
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
