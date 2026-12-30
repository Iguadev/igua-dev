import { describe, expect, it } from 'vitest';
import { courseIguacoins, formatInitialWalletBalances } from '@/lib/campus-wallet';

describe('course price estimates', () => {
  it('uses the course rate down to a cent without changing the initial balances', () => {
    const before = formatInitialWalletBalances('es');
    expect(courseIguacoins('1', 'es')).toBe(1000);
    expect(courseIguacoins('0,01', 'es')).toBe(10);
    expect(courseIguacoins('1.15', 'en')).toBe(1150);
    expect(courseIguacoins('0', 'pt')).toBe(0);
    expect(formatInitialWalletBalances('es')).toEqual(before);
  });

  it('recognizes pasted local prices and mobile decimal keys', () => {
    expect(courseIguacoins(' 1.234,50 ', 'es')).toBe(1234500);
    expect(courseIguacoins('1.234,50', 'pt')).toBe(1234500);
    expect(courseIguacoins('1,234.50', 'en')).toBe(1234500);
    expect(courseIguacoins('12.5', 'es')).toBe(12500);
    expect(courseIguacoins(',50', 'pt')).toBe(500);
    expect(courseIguacoins('12,', 'es')).toBe(12000);
  });

  it('rejects invalid prices, ambiguous separators and unsafe totals', () => {
    for (const value of [
      '',
      ' ',
      '-1',
      '1e3',
      '2,123',
      '0.001',
      '2.99,50',
      '1,23,45',
      'USD',
      '9007199254741',
    ]) {
      expect(courseIguacoins(value, 'es')).toBeNull();
    }
    expect(courseIguacoins('2.123', 'en')).toBeNull();
  });
});
