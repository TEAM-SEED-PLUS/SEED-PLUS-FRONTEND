import { infiniteQueryOptions } from '@tanstack/react-query';
import { getNewsArticles } from './newsApi';

// 서버가 RSS를 주기적으로 모아 오는 목록이라 탭을 오갈 때마다 다시 부를 필요가 없다.
const NEWS_STALE_TIME_MS = 5 * 60 * 1000;

export const newsQueryKeys = {
  all: ['news'] as const,
  articles: ['news', 'articles'] as const,
};

/** 뉴스 탭 목록 — '더 보기'를 누를 때마다 다음 쪽을 이어 붙인다 */
export const newsArticlesQuery = () =>
  infiniteQueryOptions({
    queryKey: newsQueryKeys.articles,
    queryFn: ({ pageParam, signal }) => getNewsArticles(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasNext ? lastPage.pageInfo.page + 1 : undefined,
    staleTime: NEWS_STALE_TIME_MS,
  });
