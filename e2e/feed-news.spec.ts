import { test, expect } from '@playwright/test';
import { mockNewsArticles, mockNewsArticlesFailure } from './helpers/news';

test('피드의 뉴스 탭에 서버가 준 기사가 한글 분류·출처와 함께 보인다', async ({
  page,
}) => {
  await mockNewsArticles(page);
  await page.goto('/feed');

  const first = page.getByRole('link', { name: /테스트 기사 1/ });

  // 영문 분류 코드(POLICY_FINANCE)가 한글로, 요약 자리에 출처 이름이 보인다
  await expect(first).toContainText('정책/금리');
  await expect(first).toContainText('테스트 보도자료');
  await expect(first).toContainText('2025.01.05');
  await expect(first).toContainText('1,234명');

  // 누르면 원문이 새 탭에서 열린다
  await expect(first).toHaveAttribute(
    'href',
    'https://news.example.com/articles/1'
  );
  await expect(first).toHaveAttribute('target', '_blank');

  await expect(page.getByRole('link', { name: /테스트 기사 2/ })).toContainText(
    '상권뉴스'
  );
});

test('더 보기를 누르면 다음 쪽 기사가 이어 붙는다', async ({ page }) => {
  await mockNewsArticles(page);
  await page.goto('/feed');

  await expect(page.getByRole('link', { name: /테스트 기사 3/ })).toBeHidden();

  await page.getByRole('button', { name: '더 보기' }).click();

  await expect(page.getByRole('link', { name: /테스트 기사 3/ })).toContainText(
    '시장뉴스'
  );
  // 앞서 받은 기사는 그대로 남는다
  await expect(page.getByRole('link', { name: /테스트 기사 1/ })).toBeVisible();
  // 마지막 쪽이라 버튼이 사라진다
  await expect(page.getByRole('button', { name: '더 보기' })).toBeHidden();
});

test('뉴스 목록을 불러오지 못하면 안내와 다시 시도 버튼이 보인다', async ({
  page,
}) => {
  await mockNewsArticlesFailure(page);
  await page.goto('/feed');

  await expect(
    page.getByText('뉴스를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.')
  ).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('button', { name: '다시 시도' })).toBeVisible();
});
