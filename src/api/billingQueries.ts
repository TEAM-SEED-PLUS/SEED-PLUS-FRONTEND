import { queryOptions } from '@tanstack/react-query';
import { getMySubscription, getPaymentHistory } from './billingApi';

export const billingQueryKeys = {
  all: ['billing'] as const,
  subscription: ['billing', 'subscription'] as const,
  payments: ['billing', 'payments'] as const,
};

/** 내 구독 상태 — 요금제 표시와 결제내역의 '구독 중' 판단에 쓴다 */
export const mySubscriptionQuery = (enabled: boolean) =>
  queryOptions({
    queryKey: billingQueryKeys.subscription,
    queryFn: ({ signal }) => getMySubscription(signal),
    enabled,
  });

export const paymentHistoryQuery = (enabled: boolean) =>
  queryOptions({
    queryKey: billingQueryKeys.payments,
    queryFn: ({ signal }) => getPaymentHistory(signal),
    enabled,
  });
