import type { BackdropKind } from '../../engine/schema';
import type { ColorToken } from '../../theme/tokens';

export interface BackdropRenderOptions {
  kind: BackdropKind;
  width?: number;
  height?: number;
  primaryColor?: ColorToken | string;
  secondaryColor?: ColorToken | string;
  /** Wall-mounted flag ISO/code (e.g., 'GBR') */
  wallFlagCode?: string;
  /** Wall/chalkboard location label (e.g., 'LONDON') */
  wallLabel?: string;
  /** Night window moon visibility for wooden_barracks */
  showMoon?: boolean;
  /** Hanging wax-sealed envelopes on wall wire for war_room_office */
  showEnvelopes?: boolean;
  id?: string;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  flipX?: boolean;
  opacity?: number;
}
