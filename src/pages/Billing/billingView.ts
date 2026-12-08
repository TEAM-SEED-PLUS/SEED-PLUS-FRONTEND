import type {
  PaymentHistoryResponse,
  PaymentStatus,
  SubscriptionStatusResponse,
} from '@/api/billingApi';

export type CurrentPlan = 'FREE' | 'PRO';

/** 결제내역 표의 한 줄 (Figma '결제내역' 컬럼) */
export type PaymentRow = {
  id: number;
  productName: string;
  paymentType: string;
  amount: string;
  status: string;
  paidAt: string;
  period: string;
  receiptUrl: string | null;
};

/** 구독 정보를 아직 받지 못했으면 null — 틀린 요금제를 잠깐 보여주지 않는다. */
export const toCurrentPlan = (
  subscription: SubscriptionStatusResponse | undefined
): CurrentPlan | null => {
  if (!subscription) {
    return null;
  }
  return subscription.active ? 'PRO' : 'FREE';
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  READY: '결제 대기',
  COMPLETED: '결제 완료',
  CANCELED: '결제 취소',
  FAILED: '결제 실패',
};

// 서버는 PG가 준 결제 수단 값을 그대로 내려준다. 아는 값만 한글로 바꾼다.
const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CARD: '카드',
};

const seoulDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
});

/** 2026-10-04T10:00:00+09:00 → 2026.10.04 (한국 날짜 기준) */
const formatDate = (value: string | null) => {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '-'
    : seoulDateFormatter.format(date).replaceAll('-', '.');
};

/**
 * 결제내역을 표에 그릴 모양으로 바꾼다.
 *
 * 서버의 결제내역에는 '어느 구독의 결제인지'와 이용기간이 없다. 그래서
 * 지금 유효한 구독과 같은 상품의 가장 최근 완료 결제 한 건만 그 구독의 결제로 보고,
 * 그 줄에만 구독 상태(구독 중/해지)와 이용기간(결제일~만료일)을 붙인다.
 * TODO(BE): 결제내역에 subscriptionId와 이용기간이 생기면 이 추정을 없앤다.
 */
export const toPaymentRows = (
  payments: PaymentHistoryResponse[],
  subscription: SubscriptionStatusResponse | undefined
): PaymentRow[] => {
  const subscriptionPaymentId =
    subscription?.active && subscription.productCode
      ? payments.find(
          (payment) =>
            payment.status === 'COMPLETED' &&
            payment.productCode === subscription.productCode
        )?.paymentId
      : undefined;

  return payments.map((payment) => {
    const isSubscriptionPayment = payment.paymentId === subscriptionPaymentId;
    const isRenewing =
      isSubscriptionPayment && subscription?.status === 'ACTIVE';
    const paidAt = formatDate(payment.completedAt);

    return {
      id: payment.paymentId,
      productName: payment.productName,
      paymentType: payment.paymentMethod
        ? (PAYMENT_METHOD_LABELS[payment.paymentMethod] ??
          payment.paymentMethod)
        : '-',
      amount: `${payment.amount.toLocaleString('ko-KR')}원`,
      status: isSubscriptionPayment
        ? isRenewing
          ? '구독 중'
          : '해지'
        : PAYMENT_STATUS_LABELS[payment.status],
      paidAt,
      period: isSubscriptionPayment
        ? `${paidAt}~${formatDate(subscription?.expiresAt ?? null)}`
        : '-',
      receiptUrl: payment.receiptUrl,
    };
  });
};
