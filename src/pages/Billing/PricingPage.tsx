import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { mySubscriptionQuery } from '@/api/billingQueries';
import { useAuth } from '@/auth';
import { AppFooter, HeaderUser } from '@/components/layout';
import NoticeModal from '@/components/ui/NoticeModal';
import {
  FREE_FEATURES,
  PRO_FEATURES,
  type CheckoutProductId,
} from '@/content/billingPlans';
import { useDocumentTitle } from '@/hooks';
import { toCurrentPlan } from './billingView';
import PlanCard from './PlanCard';

const buttonClass =
  'flex min-h-11 w-full items-center justify-center break-keep rounded-md bg-blue-600 px-3 py-2 text-sm leading-snug font-bold text-white transition hover:bg-blue-700 disabled:cursor-default disabled:hover:bg-blue-600';

/** 요금제/상품 소개 — FREE / PRO / (EXPERT 블러, 2차) */
const PricingPage = () => {
  useDocumentTitle('요금제 / 상품 소개');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [isExpertNoticeOpen, setIsExpertNoticeOpen] = useState(false);
  const { data: subscription } = useQuery(mySubscriptionQuery(isAuthenticated));
  // 비로그인이거나 구독 정보를 아직 받지 못했으면 어느 요금제도 강조하지 않는다.
  const currentPlan = isAuthenticated ? toCurrentPlan(subscription) : null;

  // 결제는 계정에 귀속되므로 비로그인 사용자는 로그인부터 한다.
  const goCheckout = (product: CheckoutProductId) => {
    navigate(
      isAuthenticated ? `/pricing/checkout?product=${product}` : '/login'
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-500">
      <HeaderUser />
      <main className="mx-auto w-full max-w-[1500px] flex-1 px-5 pb-16 pt-[calc(var(--header-height)+20px)] md:pt-[calc(var(--header-height)+28px)] lg:px-8">
        <h1 className="hidden text-4xl font-extrabold text-[#191f28] md:block">
          요금제 / 상품 소개
        </h1>
        <p className="mt-2 hidden text-sm text-[#4e5968] md:block">
          SEED+의 요금제와 상품을 확인해보세요!
        </p>

        <div className="grid grid-cols-1 md:mt-8 gap-6 lg:grid-cols-3">
          <PlanCard
            title="FREE 요금제"
            price="0원"
            priceUnit="/ 월"
            features={FREE_FEATURES}
            isCurrent={currentPlan === 'FREE'}
            footer={
              currentPlan === 'FREE' && (
                <button type="button" disabled className={buttonClass}>
                  구독 중인 요금제
                </button>
              )
            }
          />
          <PlanCard
            title="PRO 요금제"
            price="5,900원"
            priceUnit="/ 월"
            priceNote="연간 결제시 59,000원 / 16% 할인"
            features={PRO_FEATURES}
            isCurrent={currentPlan === 'PRO'}
            footer={
              currentPlan === 'PRO' ? (
                <button type="button" disabled className={buttonClass}>
                  구독 중인 요금제
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => goCheckout('pro-monthly')}
                    className={buttonClass}
                  >
                    PRO 요금제 월간 구독하러 가기
                  </button>
                  <button
                    type="button"
                    onClick={() => goCheckout('pro-yearly')}
                    className={buttonClass}
                  >
                    PRO 요금제 연간 구독하러 가기
                  </button>
                </div>
              )
            }
          />
          {/* EXPERT는 2차 구현 — 판매하지 않으므로 실제 가격·혜택 대신 자리만 블러로 두고, 누르면 준비 중 안내를 띄운다 */}
          <div className="relative flex flex-col">
            <PlanCard
              title="EXPERT 요금제"
              price="준비 중"
              features={['2차 오픈 예정']}
              isBlurred
              footer={
                <div className="h-11 rounded-md bg-blue-600" aria-hidden />
              }
            />
            <button
              type="button"
              onClick={() => setIsExpertNoticeOpen(true)}
              aria-label="EXPERT 요금제 (준비 중)"
              className="absolute inset-0 cursor-pointer rounded-lg"
            />
          </div>
        </div>
      </main>
      <AppFooter />

      {isExpertNoticeOpen && (
        <NoticeModal
          message="EXPERT 요금제는 준비 중에 있습니다."
          onClose={() => setIsExpertNoticeOpen(false)}
        />
      )}
    </div>
  );
};

export default PricingPage;
