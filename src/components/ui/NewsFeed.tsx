import type { NewsArticleResponse } from '@/api/newsApi';
import { formatNewsTime, toCategoryView } from '@/components/feed/newsFormat';
import { ClockIcon, EyeIcon } from './icons';

const CARD_CLASS =
  'block w-full rounded-xl border border-solid border-[#e5e8eb] bg-white px-5 py-4';

const NewsFeed = ({ article }: { article: NewsArticleResponse }) => {
  const category = toCategoryView(article.category);

  const content = (
    <>
      <span
        className={`${category.className} mb-2 inline-block rounded-sm px-2 py-0.5 text-[11px] font-semibold`}
      >
        {category.label}
      </span>
      <div className="mb-1.5 text-sm font-bold">{article.title}</div>
      {/* 원문 링크 기사는 요약이 없어 출처 이름을 대신 보여준다. */}
      <div className="text-xs text-gray-46">
        {article.summary ?? article.sourceName}
      </div>
      <div className="mt-2.5 flex gap-3 text-[11px] text-[#b0b8c1]">
        <div className="flex items-center gap-1">
          <ClockIcon className="h-3.5 w-3.5" />
          {formatNewsTime(article.publishedAt)}
        </div>
        <div className="flex items-center gap-1">
          <EyeIcon className="h-3.5 w-3.5" />
          {article.viewCount.toLocaleString()}명
        </div>
      </div>
    </>
  );

  // 원문 주소가 없는 글(내부 표시용 인사이트)은 상세 화면이 생길 때까지 누를 수 없게 둔다.
  if (!article.originalUrl) {
    return <article className={CARD_CLASS}>{content}</article>;
  }

  return (
    <article>
      <a
        href={article.originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${CARD_CLASS} transition-shadow hover:shadow-sm`}
      >
        {content}
        <span className="sr-only">(새 탭에서 열림)</span>
      </a>
    </article>
  );
};

export default NewsFeed;
