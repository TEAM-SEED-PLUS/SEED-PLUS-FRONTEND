import { apiClient } from './httpClient';

// 결제·구독 API (BE payment 모듈, PG는 GMPay).
// 화면이 지금 쓰는 것은 조회 2개다.
// - 결제 요청(POST /payments/orders, /subscriptions/card-registrations)은
//   결제 후 돌아올 화면이 정해지지 않아 아직 연동하지 않았다.
// - 구독 해지(DELETE /subscriptions/{id})는 시안 '해지 팝업'의 약관 문구가
//   정해지지 않아 아직 연동하지 않았다.

type ApiResponse<T> = {
  status: number | string;
  code: number;
  message: string;
  data: T;
};

type PageResponse<T> = {
  content: T[];
  pageInfo: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    hasNext: boolean;
    isLast: boolean;
  };
};

export type PaymentProductCode =
  | 'PRO_MONTHLY'
  | 'PRO_YEARLY'
  | 'SURVIVAL_REPORT';

export type SubscriptionStatus =
  | 'PENDING'
  | 'ACTIVE'
  | 'PAYMENT_FAILED'
  | 'CANCELED'
  | 'EXPIRED';

/** 구독한 적이 없으면 모든 값이 null이고 active는 false다. */
export type SubscriptionStatusResponse = {
  subscriptionId: number | null;
  productCode: PaymentProductCode | null;
  status: SubscriptionStatus | null;
  /** 지금 PRO 혜택을 쓸 수 있는지. 해지했어도 만료일 전이면 true다. */
  active: boolean;
  startedAt: string | null;
  expiresAt: string | null;
  nextBillingAt: string | null;
  canceledAt: string | null;
};

export type PaymentStatus = 'READY' | 'COMPLETED' | 'CANCELED' | 'FAILED';

export type PaymentHistoryResponse = {
  paymentId: number;
  productCode: PaymentProductCode;
  productName: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: string | null;
  receiptUrl: string | null;
  completedAt: string | null;
};

export const getMySubscription = async (signal?: AbortSignal) => {
  const response = await apiClient.get<ApiResponse<SubscriptionStatusResponse>>(
    '/api/v1/subscriptions/me',
    { signal }
  );
  return response.data.data;
};

// 결제내역 시안에 페이지 이동이 없어 BE 허용 최대(100건)를 한 번에 받는다.
const PAYMENT_HISTORY_SIZE = 100;

export const getPaymentHistory = async (signal?: AbortSignal) => {
  const response = await apiClient.get<
    ApiResponse<PageResponse<PaymentHistoryResponse>>
  >('/api/v1/payments/history', {
    params: { page: 0, size: PAYMENT_HISTORY_SIZE },
    signal,
  });
  return response.data.data.content;
};
