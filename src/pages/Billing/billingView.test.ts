import { describe, expect, it } from 'vitest';
import type {
  PaymentHistoryResponse,
  SubscriptionStatusResponse,
} from '@/api/billingApi';
import { toCurrentPlan, toPaymentRows } from './billingView';

const noSubscription: SubscriptionStatusResponse = {
  subscriptionId: null,
  productCode: null,
  status: null,
  active: false,
  startedAt: null,
  expiresAt: null,
  nextBillingAt: null,
  canceledAt: null,
};

const activeMonthly: SubscriptionStatusResponse = {
  subscriptionId: 7,
  productCode: 'PRO_MONTHLY',
  status: 'ACTIVE',
  active: true,
  startedAt: '2026-10-04T10:00:00+09:00',
  expiresAt: '2026-11-04T10:00:00+09:00',
  nextBillingAt: '2026-11-04T10:00:00+09:00',
  canceledAt: null,
};

const payment = (
  overrides: Partial<PaymentHistoryResponse>
): PaymentHistoryResponse => ({
  paymentId: 1,
  productCode: 'PRO_MONTHLY',
  productName: 'PRO 월간 구독',
  amount: 5900,
  status: 'COMPLETED',
  paymentMethod: 'CARD',
  receiptUrl: 'https://receipt.example.com/1',
  completedAt: '2026-10-04T10:00:00+09:00',
  ...overrides,
});

describe('toCurrentPlan', () => {
  it('구독 정보를 아직 받지 못했으면 요금제를 정하지 않는다', () => {
    expect(toCurrentPlan(undefined)).toBeNull();
  });

  it('구독한 적이 없으면 FREE다', () => {
    expect(toCurrentPlan(noSubscription)).toBe('FREE');
  });

  it('구독이 유효하면 PRO다', () => {
    expect(toCurrentPlan(activeMonthly)).toBe('PRO');
  });

  it('해지했어도 만료일 전이면 PRO다', () => {
    expect(
      toCurrentPlan({
        ...activeMonthly,
        status: 'CANCELED',
        nextBillingAt: null,
      })
    ).toBe('PRO');
  });

  it('만료된 구독은 FREE다', () => {
    expect(
      toCurrentPlan({ ...activeMonthly, status: 'EXPIRED', active: false })
    ).toBe('FREE');
  });
});

describe('toPaymentRows', () => {
  it('금액·결제일·결제 유형을 화면 표기로 바꾼다', () => {
    const [row] = toPaymentRows([payment({})], noSubscription);

    expect(row).toMatchObject({
      id: 1,
      productName: 'PRO 월간 구독',
      paymentType: '카드',
      amount: '5,900원',
      status: '결제 완료',
      paidAt: '2026.10.04',
      period: '-',
      receiptUrl: 'https://receipt.example.com/1',
    });
  });

  it('유효한 구독의 가장 최근 결제만 구독 중으로 표시한다', () => {
    const rows = toPaymentRows(
      [
        payment({ paymentId: 2, completedAt: '2026-10-04T10:00:00+09:00' }),
        payment({ paymentId: 1, completedAt: '2026-09-04T10:00:00+09:00' }),
      ],
      activeMonthly
    );

    expect(rows[0]).toMatchObject({
      status: '구독 중',
      period: '2026.10.04~2026.11.04',
    });
    expect(rows[1]).toMatchObject({
      status: '결제 완료',
      period: '-',
    });
  });

  it('해지한 구독의 결제는 만료일까지 해지로 표시한다', () => {
    const [row] = toPaymentRows([payment({})], {
      ...activeMonthly,
      status: 'CANCELED',
      nextBillingAt: null,
    });

    expect(row).toMatchObject({
      status: '해지',
      period: '2026.10.04~2026.11.04',
    });
  });

  it('단건 결제는 구독 상태와 무관하다', () => {
    const [row] = toPaymentRows(
      [
        payment({
          productCode: 'SURVIVAL_REPORT',
          productName: '생존율 상세 리포트',
          amount: 9000,
        }),
      ],
      activeMonthly
    );

    expect(row).toMatchObject({
      status: '결제 완료',
      amount: '9,000원',
      period: '-',
    });
  });

  it('취소·실패한 결제는 구독 중으로 표시하지 않는다', () => {
    const rows = toPaymentRows(
      [
        payment({ paymentId: 3, status: 'CANCELED' }),
        payment({ paymentId: 2, status: 'FAILED', completedAt: null }),
      ],
      activeMonthly
    );

    expect(rows.map((row) => row.status)).toEqual(['결제 취소', '결제 실패']);
    expect(rows[1].paidAt).toBe('-');
  });

  it('모르는 결제 수단은 서버 값을 그대로 보여주고, 없으면 -로 둔다', () => {
    const rows = toPaymentRows(
      [
        payment({ paymentId: 2, paymentMethod: 'KAKAOPAY' }),
        payment({ paymentId: 1, paymentMethod: null }),
      ],
      noSubscription
    );

    expect(rows.map((row) => row.paymentType)).toEqual(['KAKAOPAY', '-']);
  });
});
