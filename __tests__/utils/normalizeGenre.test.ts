import { normalizeGenre } from '../../utils/normalizeGenre';

describe('normalizeGenre', () => {
  it('maps hip-hop variants', () => {
    expect(normalizeGenre('hip hop')).toBe('hip-hop');
    expect(normalizeGenre('Hip-Hop')).toBe('hip-hop');
    expect(normalizeGenre('Rap')).toBe('hip-hop');
    expect(normalizeGenre('trap')).toBe('hip-hop');
    expect(normalizeGenre('Boom Bap')).toBe('hip-hop');
  });

  it('maps electronic variants', () => {
    expect(normalizeGenre('Electronic')).toBe('electronic');
    expect(normalizeGenre('house')).toBe('electronic');
    expect(normalizeGenre('techno')).toBe('electronic');
    expect(normalizeGenre('EDM')).toBe('electronic');
    expect(normalizeGenre('drum and bass')).toBe('electronic');
  });

  it('maps soul/funk variants', () => {
    expect(normalizeGenre('Soul')).toBe('soul-funk');
    expect(normalizeGenre('Funk')).toBe('soul-funk');
    expect(normalizeGenre('R&B')).toBe('soul-funk');
    expect(normalizeGenre('Motown')).toBe('soul-funk');
    expect(normalizeGenre('Disco')).toBe('soul-funk');
  });

  it('maps rock variants', () => {
    expect(normalizeGenre('Rock')).toBe('rock');
    expect(normalizeGenre('alternative')).toBe('rock');
    expect(normalizeGenre('punk')).toBe('rock');
    expect(normalizeGenre('indie')).toBe('rock');
  });

  it('maps pop variants', () => {
    expect(normalizeGenre('Pop')).toBe('pop');
    expect(normalizeGenre('synth-pop')).toBe('pop');
    expect(normalizeGenre('dance-pop')).toBe('pop');
  });

  it('returns other for unrecognized genres', () => {
    expect(normalizeGenre('Jazz')).toBe('other');
    expect(normalizeGenre('Classical')).toBe('other');
    expect(normalizeGenre('Reggae')).toBe('other');
    expect(normalizeGenre('')).toBe('other');
  });
});
