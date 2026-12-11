import { useInfiniteQuery } from '@tanstack/react-query';
import { newsArticlesQuery } from '@/api/newsQueries';
import NewsFeed from '@/components/ui/NewsFeed';
import { SpinnerIcon } from '@/components/ui/icons';

const MESSAGE_CLASS =
  'rounded-lg border border-[#d8dde5] bg-white px-5 py-14 text-center text-sm font-medium text-gray-46';

const MORE_BUTTON_CLASS =
  'h-10 rounded-md border border-[#d8dde5] bg-white px-6 text-sm font-bold text-[#4e5968] transition hover:border-blue-600 hover:text-blue-600';

/** 피드 > 뉴스 탭 목록 */
const NewsList = () => {
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery(newsArticlesQuery());

  if (isPending) {
    return (
      <div className="flex justify-center py-6" role="status">
        <SpinnerIcon className="h-8 w-8 text-blue-600" />
        <span className="sr-only">뉴스를 불러오는 중입니다.</span>
      </div>
    );
  }

  // 첫 쪽부터 실패한 경우. 다음 쪽만 실패하면 받아 둔 목록은 그대로 보여준다.
  if (isError && !data) {
    return (
      <div className={MESSAGE_CLASS} role="alert">
        <p>뉴스를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className={`mt-4 ${MORE_BUTTON_CLASS}`}
        >
          다시 시도
        </button>
      </div>
    );
  }

  const articles = data.pages.flatMap((page) => page.content);

  if (articles.length === 0) {
    return <div className={MESSAGE_CLASS}>아직 등록된 뉴스가 없습니다.</div>;
  }

  return (
    <div>
      <div className="space-y-3">
        {articles.map((article) => (
          <NewsFeed key={article.id} article={article} />
        ))}
      </div>

      {isFetchingNextPage ? (
        <div className="flex justify-center py-6" role="status">
          <SpinnerIcon className="h-8 w-8 text-blue-600" />
          <span className="sr-only">뉴스를 불러오는 중입니다.</span>
        </div>
      ) : (
        hasNextPage && (
          <div className="mt-4 flex flex-col items-center gap-2">
            {isFetchNextPageError && (
              <p role="alert" className="text-xs text-[#e5484d]">
                다음 뉴스를 불러오지 못했습니다. 다시 시도해주세요.
              </p>
            )}
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              className={MORE_BUTTON_CLASS}
            >
              더 보기
            </button>
          </div>
        )
      )}
    </div>
  );
};

export default NewsList;
