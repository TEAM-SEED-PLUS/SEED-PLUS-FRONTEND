import { useState } from 'react';
import {
  CommunityFeed,
  FeedSidebar,
  FeedTabs,
  NewsList,
} from '@/components/feed';
import { AppFooter, HeaderUser } from '@/components/layout';
import { useDocumentTitle } from '@/hooks';

const FeedPage = () => {
  const [activeTab, setActiveTab] = useState<'news' | 'community'>('news');
  useDocumentTitle('창업 피드');

  return (
    <div className="flex min-h-screen flex-col bg-gray-500">
      <HeaderUser activeNav="feed" />
      <main className="mx-auto flex w-full max-w-[1500px] flex-1 gap-6 px-6 pb-10 pt-[calc(var(--header-height)+24px)]">
        <section className="min-w-0 flex-1">
          <FeedTabs activeTab={activeTab} onChange={setActiveTab} />
          <div className="mt-5">
            {activeTab === 'news' ? <NewsList /> : <CommunityFeed />}
          </div>
        </section>
        <FeedSidebar />
      </main>
      <AppFooter />
    </div>
  );
};

export default FeedPage;
