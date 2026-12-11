import type { NewsCategory } from '@/api/newsApi';
import { formatCommunityDate } from './communityFormat';

type CategoryView = { label: string; className: string };

// 서버의 영문 분류 코드를 화면의 한글 이름·색으로 바꾼다.
const CATEGORY_VIEWS: Record<NewsCategory, CategoryView> = {
  MARKET: { label: '시장뉴스', className: 'bg-blue-300 text-blue-600' },
  POLICY_FINANCE: {
    label: '정책/금리',
    className: 'bg-[#fce8ff] text-[#9c27b0]',
  },
  COMMERCIAL: { label: '상권뉴스', className: 'bg-[#e8fff3] text-[#05c072]' },
  TRANSACTION: { label: '거래뉴스', className: 'bg-[#fff3e0] text-[#ff9500]' },
};

/** 서버가 모르는 분류를 새로 보내면 코드를 그대로 회색으로 보여준다 */
export const toCategoryView = (category: string): CategoryView =>
  CATEGORY_VIEWS[category as NewsCategory] ?? {
    label: category,
    className: 'bg-gray-100 text-gray-600',
  };

const MINUTE_IN_MS = 60 * 1000;
const HOUR_IN_MS = 60 * MINUTE_IN_MS;
const DAY_IN_MS = 24 * HOUR_IN_MS;

/**
 * 게시 시각을 '방금 전 / 15분 전 / 3시간 전 / 2일 전'으로, 7일이 지나면 날짜(한국 시간)로 표시한다.
 * 읽을 수 없는 값이면 빈 문자열을 돌려준다.
 */
export const formatNewsTime = (iso: string, now: Date = new Date()) => {
  const published = new Date(iso);
  if (Number.isNaN(published.getTime())) return '';

  // 서버와 기기 시계 차이로 미래 시각이 오면 '방금 전'으로 본다.
  const diff = now.getTime() - published.getTime();
  if (diff < MINUTE_IN_MS) return '방금 전';
  if (diff < HOUR_IN_MS) return `${Math.floor(diff / MINUTE_IN_MS)}분 전`;
  if (diff < DAY_IN_MS) return `${Math.floor(diff / HOUR_IN_MS)}시간 전`;
  if (diff < 7 * DAY_IN_MS) return `${Math.floor(diff / DAY_IN_MS)}일 전`;
  return formatCommunityDate(iso);
};
