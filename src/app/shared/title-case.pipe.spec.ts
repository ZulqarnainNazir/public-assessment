import { TitleCasePipe } from './title-case.pipe';

describe('TitleCasePipe', () => {
  let pipe: TitleCasePipe;

  beforeEach(() => {
    pipe = new TitleCasePipe();
  });

  it('converts single word', () => {
    expect(pipe.transform('active')).toBe('Active');
  });

  it('converts underscore-separated status', () => {
    expect(pipe.transform('in_maintenance')).toBe('In Maintenance');
  });

  it('handles already-capitalised input', () => {
    expect(pipe.transform('Parked')).toBe('Parked');
  });

  it('returns empty string for null', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('returns empty string for empty input', () => {
    expect(pipe.transform('')).toBe('');
  });
});
