import {lazy, Suspense, useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {BlogPost, IMPORTED_POSTS} from './data/posts';
import {detectInitialPostFromLocation, fetchLiveBloggerPosts} from './services/bloggerSync';
import {updateDocumentSeo} from './utils/seoManager';
import {TopBar} from './components/TopBar';
import {HeroSection} from './components/HeroSection';
import {AboutAndHonors} from './components/AboutAndHonors';
import {EngineeringPractice} from './components/EngineeringPractice';
import {CareerTimeline} from './components/CareerTimeline';
import {WritingArchive} from './components/WritingArchive';
import {EndorsementsAndContact} from './components/EndorsementsAndContact';
import {Footer} from './components/Footer';

const ArticleReaderModal = lazy(() =>
  import('./components/ArticleReaderModal').then((m) => ({default: m.ArticleReaderModal}))
);

export default function App() {
  const [posts, setPosts] = useState<BlogPost[]>(IMPORTED_POSTS);
  const [activePost, setActivePost] = useState<BlogPost | null>(() =>
    detectInitialPostFromLocation(IMPORTED_POSTS)
  );

  useEffect(() => {
    updateDocumentSeo(activePost);
  }, [activePost]);

  useEffect(() => {
    let active = true;

    const runSync = () => {
      fetchLiveBloggerPosts().then((syncedPosts) => {
        if (!active) return;
        setPosts(syncedPosts);
        setActivePost((current) => {
          if (current) return current;
          return detectInitialPostFromLocation(syncedPosts);
        });
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runSync, {timeout: 2000});
      return () => {
        active = false;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = globalThis.setTimeout(runSync, 250);
    return () => {
      active = false;
      globalThis.clearTimeout(timer);
    };
  }, []);

  const handleSelectPost = (post: BlogPost) => {
    setActivePost(post);
  };

  const handleCloseReader = () => {
    setActivePost(null);
    if (typeof window !== 'undefined' && window.location.search.includes('post=')) {
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090D16] text-[#141413]">
        <TopBar />

        <main>
          <HeroSection postCount={posts.length} />
          <AboutAndHonors />
          <EngineeringPractice />
          <CareerTimeline />
          <WritingArchive posts={posts} onSelectPost={handleSelectPost} />
          <EndorsementsAndContact />
        </main>

        <Footer />

        {activePost && (
          <Suspense fallback={null}>
            <ArticleReaderModal
              post={activePost}
              posts={posts}
              onClose={handleCloseReader}
              onSelectPost={handleSelectPost}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
