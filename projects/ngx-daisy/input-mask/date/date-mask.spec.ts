import { getDsyInputMaskEditableValue } from '@ngx-daisy/cdk/input-mask';
import { dateMask } from '@ngx-daisy/cdk/input-mask/date';

describe('ISO date mask', () => {
  const mask = dateMask();

  it('formats compact and partial values and exposes the digits as editable text', () => {
    expect(mask.format('2024022').text).toBe('2024-02-2');
    expect(mask.format('20240229').text).toBe('2024-02-29');
    expect(getDsyInputMaskEditableValue('2024-02-29', mask)).toBe('20240229');
  });

  it('parses valid Gregorian calendar days at UTC midnight, including early ISO years', () => {
    for (const day of ['0000-02-29', '0001-01-01', '0099-12-31', '2000-02-29', '9999-12-31']) {
      const date = mask.typedValue.parse(day);
      expect(date?.toISOString()).toBe(`${day}T00:00:00.000Z`);
      expect(mask.typedValue.format(date)).toBe(day);
    }
  });

  it('leaves malformed calendar drafts editable while parsing them as null', () => {
    for (const day of ['', '2024-02-2', '2023-02-29', '1900-02-29', '2024-04-31', '2024-00-01']) {
      expect(mask.typedValue.parse(day)).toBeNull();
      expect(mask.format(day).text).toBe(day);
    }
    expect(mask.typedValue.parse('2024-02-29\n')).toBeNull();
    expect(mask.typedValue.parse('2024-02-29T10:00:00.000Z')).toBeNull();
  });

  it('writes the UTC calendar day and clears unsupported Date values', () => {
    expect(mask.typedValue.format(new Date('2024-03-01T23:30:00-06:00'))).toBe('2024-03-02');
    expect(mask.typedValue.format(null)).toBe('');
    expect(mask.typedValue.format(new Date(NaN))).toBe('');
    expect(mask.typedValue.format(new Date('+010000-01-01T00:00:00.000Z'))).toBe('');
  });
});
