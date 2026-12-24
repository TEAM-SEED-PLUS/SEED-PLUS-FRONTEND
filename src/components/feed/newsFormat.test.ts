import { describe, expect, it } from 'vitest';
import { formatNewsTime, toCategoryView } from './newsFormat';

describe('toCategoryView', () => {
  it.each([
    ['MARKET', '시장뉴스'],
    ['POLICY_FINANCE', '정책/금리'],
    ['COMMERCIAL', '상권뉴스'],
    ['TRANSACTION', '거래뉴스'],
  ])('%s를 %s로 바꾼다', (code, label) => {
    expect(toCategoryView(code).label).toBe(label);
  });

  it('모르는 분류는 코드를 그대로 보여준다', () => {
    expect(toCategoryView('NEW_CODE').label).toBe('NEW_CODE');
  });
});

describe('formatNewsTime', () => {
  const now = new Date('2026-11-27T03:00:00Z');

  it.each([
    ['2026-11-27T02:59:30Z', '방금 전'],
    ['2026-11-27T02:45:00Z', '15분 전'],
    ['2026-11-27T00:00:00Z', '3시간 전'],
    ['2026-11-25T03:00:00Z', '2일 전'],
    ['2026-11-27T04:00:00Z', '방금 전'], // 미래 시각
  ])('%s → %s', (iso, expected) => {
    expect(formatNewsTime(iso, now)).toBe(expected);
  });

  it('7일이 지나면 한국 날짜로 보여준다', () => {
    // UTC 11월 19일 16시는 한국 시간 11월 20일 1시다.
    expect(formatNewsTime('2026-11-19T16:00:00Z', now)).toBe('2026.11.20');
  });

  it('읽을 수 없는 값이면 빈 문자열이다', () => {
    expect(formatNewsTime('not-a-date', now)).toBe('');
  });
});
