import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { mySubscriptionQuery, paymentHistoryQuery } from '@/api/billingQueries';
import { useAuth } from '@/auth';
import { AppFooter, AuthCheckingScreen, HeaderUser } from '@/components/layout';
import { useDocumentTitle } from '@/hooks';
import { toPaymentRows } from './billingView';

const COLUMNS = [
  '상품명',
  '결제 유형',
  '결제 금액',
  '상태',
  '결제일',
  '이용기간',
];

// 모바일 시안은 여섯 칸과 [자세히 보기]를 한 줄에 넣는다 — 글자와 여백을 줄여 가로 스크롤 없이 맞춘다.
// (시안은 폭 440 기준이라 393 폭 기기에서는 글자를 10px까지 줄여야 들어간다.)
const cellClass =
  'border-y border-[#e5e8eb] px-1 py-3 md:whitespace-nowrap md:px-3';
const headerCellClass =
  'whitespace-nowrap px-1 py-3 font-bold text-[#191f28] md:px-3';

/** 내 결제 현황 */
const PaymentHistoryPage = () => {
  useDocumentTitle('내 결제 현황');
  const { status, isAuthenticated } = useAuth();
  const paymentsQuery = useQuery(paymentHistoryQuery(isAuthenticated));
  const subscriptionQuery = useQuery(mySubscriptionQuery(isAuthenticated));

  if (status === 'loading') {
    return <AuthCheckingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 구독 조회가 실패해도 결제내역은 보여준다(그 경우 구독 상태·이용기간만 빠진다).
  const rows = toPaymentRows(paymentsQuery.data ?? [], subscriptionQuery.data);
  const emptyMessage = paymentsQuery.isPending
    ? '결제 내역을 불러오는 중입니다.'
    : paymentsQuery.isError
      ? '결제 내역을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'
      : '결제 내역이 없습니다.';

  return (
    <div className="flex min-h-screen flex-col bg-gray-500">
      <HeaderUser />
      <main className="mx-auto w-full max-w-[1500px] flex-1 px-3 pb-16 pt-[calc(var(--header-height)+16px)] md:px-5 md:pt-[calc(var(--header-height)+28px)] lg:px-8">
        <h1 className="hidden text-4xl font-extrabold text-[#191f28] md:block">
          내 결제 현황
        </h1>

        {/* overflow-x-auto는 더 좁은 기기에서 표가 화면을 넘기지 않게 하는 안전망이다 */}
        <section className="mt-0 overflow-x-auto rounded-lg border border-[#e5e8eb] bg-white p-2 md:mt-8 md:p-6">
          <table className="w-full border-separate border-spacing-y-4 text-left text-[10px] md:text-base">
            <thead>
              <tr className="bg-[#f7f8fa]">
                {COLUMNS.map((column) => (
                  <th key={column} scope="col" className={headerCellClass}>
                    {column}
                  </th>
                ))}
                <th
                  scope="col"
                  aria-label="영수증"
                  className={headerCellClass}
                />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={COLUMNS.length + 1}
                    className="px-3 py-16 text-center text-sm text-gray-46"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const [periodStart, periodEnd] = row.period.split('~');

                  return (
                    <tr key={row.id} className="text-[#191f28]">
                      <td className={`rounded-l-md border-l ${cellClass}`}>
                        {row.productName}
                      </td>
                      <td className={cellClass}>{row.paymentType}</td>
                      <td className={`whitespace-nowrap ${cellClass}`}>
                        {row.amount}
                      </td>
                      <td className={cellClass}>{row.status}</td>
                      <td className={`whitespace-nowrap ${cellClass}`}>
                        {row.paidAt}
                      </td>
                      <td className={`whitespace-nowrap ${cellClass}`}>
                        {periodStart}
                        {periodEnd && (
                          <>
                            {/* 모바일에서는 시안처럼 두 줄로 나눈다 */}
                            <br className="md:hidden" />~{periodEnd}
                          </>
                        )}
                      </td>
                      <td
                        className={`whitespace-nowrap rounded-r-md border-r text-right ${cellClass}`}
                      >
                        {row.receiptUrl && (
                          <a
                            href={row.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                          >
                            자세히 보기
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      </main>
      <AppFooter />
    </div>
  );
};

export default PaymentHistoryPage;
