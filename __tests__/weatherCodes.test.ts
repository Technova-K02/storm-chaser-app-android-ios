import { describeWeatherCode } from '../src/features/weather/weatherCodes';

describe('describeWeatherCode', () => {
  it('maps common thunderstorm codes', () => {
    expect(describeWeatherCode(95)).toBe('Thunderstorm');
    expect(describeWeatherCode(96)).toBe('Thunderstorm with hail');
    expect(describeWeatherCode(99)).toBe('Thunderstorm with hail');
  });

  it('falls back to Code N for unknown values', () => {
    expect(describeWeatherCode(1234)).toBe('Code 1234');
  });
});

