import type { Page } from '@playwright/test';
import { corsHeaders, fulfillJson } from './auth';

const article = (id: number, overrides: Record<string, unknown> = {}) => ({
  id,
  source: 'TEST_SOURCE',
  sourceName: '테스트 보도자료',
  contentType: 'NEWS',
  displayMode: 'OUTLINK',
  category: 'POLICY_FINANCE',
  title: `테스트 기사 ${id}`,
  summary: null,
  body: null,
  originalUrl: `https://news.example.com/articles/${id}`,
  publishedAt: '2025-01-05T03:00:00Z',
  viewCount: 1234,
  tags: [],
  regions: [],
  industries: [],
  ...overrides,
});

const pageInfo = (page: number, hasNext: boolean) => ({
  page,
  size: 20,
  totalElements: 3,
  totalPages: 2,
  hasNext,
  isLast: !hasNext,
});

/** 뉴스 목록: 첫 쪽에 2건(다음 쪽 있음), 둘째 쪽에 1건을 돌려준다. */
export const mockNewsArticles = async (page: Page) => {
  // 따로 정하지 않은 API 요청은 실제 서버로 보내지 않고 실패시킨다(가장 낮은 순위).
  await page.route('**/api/v1/**', (route) =>
    route.fulfill({ status: 503, headers: corsHeaders })
  );

  await page.route('**/api/v1/news/articles?*', (route) => {
    const requested = new URL(route.request().url()).searchParams.get('page');

    if (requested === '1') {
      return fulfillJson(route, {
        content: [article(3, { category: 'MARKET' })],
        pageInfo: pageInfo(1, false),
      });
    }

    return fulfillJson(route, {
      content: [article(1), article(2, { category: 'COMMERCIAL' })],
      pageInfo: pageInfo(0, true),
    });
  });
};

/** 뉴스 목록 요청이 실패하게 한다. */
export const mockNewsArticlesFailure = async (page: Page) => {
  await page.route('**/api/v1/**', (route) =>
    route.fulfill({ status: 503, headers: corsHeaders })
  );
};
