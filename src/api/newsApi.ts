import { apiClient } from './httpClient';

// 뉴스(피드 > 뉴스) API (BE news 모듈). 조회는 비로그인도 가능하다.
// 화면이 지금 쓰는 것은 목록 하나다.
// - 조회수 기록(POST /articles/{id}/views)은 아직 연동하지 않았다.
// - 인기 TOP3(/popular), 일간 브리핑(/digests), 상세(/articles/{id})는 쓰는 화면이 없다.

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

export type NewsCategory =
  | 'MARKET'
  | 'COMMERCIAL'
  | 'TRANSACTION'
  | 'POLICY_FINANCE';

type NewsTag = { id: number; name: string };

export type NewsArticleResponse = {
  id: number;
  source: string;
  /** 출처 이름. 예: '중소벤처기업부 보도자료' */
  sourceName: string;
  contentType: 'NEWS' | 'INSIGHT';
  /** OUTLINK는 원문 사이트로 보내는 기사라 summary·body가 null이다. */
  displayMode: string;
  category: NewsCategory;
  title: string;
  summary: string | null;
  body: string | null;
  originalUrl: string | null;
  /** UTC 시각(ISO 8601) */
  publishedAt: string;
  viewCount: number;
  tags: string[];
  regions: NewsTag[];
  industries: NewsTag[];
};

export const NEWS_PAGE_SIZE = 20;

/** 최신순 목록. page는 0부터 센다. */
export const getNewsArticles = async (page: number, signal?: AbortSignal) => {
  const response = await apiClient.get<
    ApiResponse<PageResponse<NewsArticleResponse>>
  >('/api/v1/news/articles', {
    params: { page, size: NEWS_PAGE_SIZE },
    signal,
  });
  return response.data.data;
};
