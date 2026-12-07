import { describe, expect, it } from 'vitest';
import { renderBackdrop } from '../src/assets';

describe('Outdoor Battlefield Backdrop & Asset Rig Parity', () => {
  it('renders outdoor battlefield backdrop cleanly in daylight and night/dusk variants', () => {
    const daySvg = renderBackdrop({
      kind: 'battlefield',
      width: 540,
      height: 960,
      wallFlagCode: 'USA',
      wallLabel: 'PALO ALTO',
      showMoon: false,
    });
    expect(daySvg).toContain('data-backdrop="battlefield"');
    expect(daySvg).toContain('#8AB6D6');
    expect(daySvg).toContain('#6D8C4F');
    expect(daySvg).toContain('PALO ALTO');
    expect(daySvg).toContain('data-part="artillery-plume"');
    expect(daySvg.toLowerCase()).not.toContain('crayon');

    const nightSvg = renderBackdrop({
      kind: 'battlefield',
      width: 540,
      height: 960,
      wallFlagCode: 'MEX',
      wallLabel: 'MONTERREY & SALTILLO',
      showMoon: true,
    });
    expect(nightSvg).toContain('data-backdrop="battlefield"');
    expect(nightSvg).toContain('#1D2B44');
    expect(nightSvg).toContain('MONTERREY &amp; SALTILLO');
    expect(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(nightSvg)).toBe(false);
  });
});
