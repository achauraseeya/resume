import {lazy, Suspense, useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {ArrowLeft, FolderSync, LogOut, PenSquare, Save} from 'lucide-react';
import {BlogPost, IMPORTED_POSTS} from './data/posts';
import {detectInitialPostFromLocation, fetchLiveBloggerPosts} from './services/bloggerSync';
import {SiteContentProvider, useSiteContent} from './context/SiteContentContext';
import {updateDocumentSeo} from './utils/seoManager';
import {TopBar} from './components/TopBar';
import {HeroSection} from './components/HeroSection';
import {AboutAndHonors} from './components/AboutAndHonors';
import {EngineeringPractice} from './components/EngineeringPractice';
import {CareerTimeline} from './components/CareerTimeline';
import {WritingArchive} from './components/WritingArchive';
import {EndorsementsAndContact} from './components/EndorsementsAndContact';
import {Footer} from './components/Footer';
import {renderSanitizedBloggerHtml} from './utils/safeHtmlRenderer';
import {IMPORTED_POST_BODIES} from './data/postBodies';
import type {EditorTab} from './components/AdminEditorDrawer';

const ArticleReaderModal = lazy(() =>
  import('./components/ArticleReaderModal').then((m) => ({default: m.ArticleReaderModal}))
);
const AdminAuthModal = lazy(() =>
  import('./components/AdminAuthModal').then((m) => ({default: m.AdminAuthModal}))
);
const AdminEditorDrawer = lazy(() =>
  import('./components/AdminEditorDrawer').then((m) => ({default: m.AdminEditorDrawer}))
);

function AppContent() {
  const {
    content,
    isAdmin,
    adminConfig,
    workspaceSyncAvailable,
    isPublishing,
    isSyncingFromGitHub,
    publishStatus,
    loginWithPat,
    logoutAdmin,
    updateContentPreview,
    saveAndPublish,
    scanGitHubChanges,
    syncAllFromGitHub,
    clearPublishStatus,
  } = useSiteContent();

  const [posts, setPosts] = useState<BlogPost[]>(IMPORTED_POSTS);
  const [activePost, setActivePost] = useState<BlogPost | null>(() => {
    const initial = detectInitialPostFromLocation(IMPORTED_POSTS);
    if (initial) return initial;
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.toLowerCase();
      if (pathname.includes('/p/about') || pathname.includes('about-abhishek-chaurasiya')) {
        return {
          id: 'about-abhishek-chaurasiya',
          title: 'About Abhishek Chaurasiya',
          slug: '/p/about-abhishek-chaurasiya.html',
          url: window.location.href,
          publishedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          categories: ['Biography'],
          excerpt: 'Structural Engineer & Bureaucrat at Ministry of Urban Development, Government of Nepal. Graduate of IIT Bombay and MSRIT Gold Medalist.',
          contentHtml: `
            <h2>Hello, I’m Abhishek.</h2>
            <p><strong>Structural Engineer & Bureaucrat</strong></p>
            <p>Born in 1997 in Jeetpur to Sunil Prasad Chaurasiya and Rita Devi Chaurasiya, I spent my formative years in Kathmandu—completing schooling at Kathmandu Xavier’s Public School and higher secondary studies at Goldengate International College while travelling extensively across India. Early inspiration from the structural philosophy of Fazlur Rahman Khan drew me toward civil and structural engineering.</p>
            <p>Following strong performance in higher secondary school, I was nominated for a prestigious Government of India scholarship to pursue Civil Engineering at M.S. Ramaiah Institute of Technology (MSRIT), Bangalore. Graduating in the top 2% of my cohort, I was conferred the Civil Engineering Gold Medal alongside the Best Achiever Award, Best Student Award, Best Project Award, and Punctuality Award. Under Prof. Prashant Sunagar, I developed an analytical model for Particle Tuned Mass Dampers.</p>
            <p>I subsequently completed my M.Tech in Structural Engineering at the Indian Institute of Technology (IIT) Bombay in 2022, conducting thesis research on the performance assessment and seismic retrofit of torsionally irregular structures under Prof. Meera Raghunandan. After working with Spectrum Techno Consultants in Mumbai, I joined the Ministry of Urban Development, Government of Nepal, where I serve as a Government Engineer.</p>
            <p>Beyond structural engineering, I maintain an enduring interest in global macroeconomics, public debt, South Asian geopolitics, and financial literacy—having founded the fintech publication StartupBuzz at MSRIT and co-built SharezaNepal during my postgraduate years at IIT Bombay.</p>
          `,
          coverImage: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh-Rh1sGLcX14eVFeBueRUBaEac0iuDQbLv0pUAp5cMaDCAJV4V99mB1ITc51iIMqdPubADVmlrVtvJ4WSWADSoBPMAjELS4xjX5aPutnR6825QU-x9zjCwJ5PmeZ30ZQ/s800/29664941_1905707182836135_6914676814031836137_o.jpg',
          readingMinutes: 4,
        };
      }
    }
    return null;
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('seo');

  useEffect(() => {
    updateDocumentSeo(activePost, content);
  }, [activePost, content]);

  useEffect(() => {
    const handlePopState = () => {
      const currentPost = detectInitialPostFromLocation(posts);
      if (!currentPost && typeof window !== 'undefined') {
        const pathname = window.location.pathname.toLowerCase();
        if (pathname.includes('/p/about') || pathname.includes('about-abhishek-chaurasiya')) {
          setActivePost({
            id: 'about-abhishek-chaurasiya',
            title: 'About Abhishek Chaurasiya',
            slug: '/p/about-abhishek-chaurasiya.html',
            url: window.location.href,
            publishedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            categories: ['Biography'],
            excerpt: 'Structural Engineer & Bureaucrat at Ministry of Urban Development, Government of Nepal. Graduate of IIT Bombay and MSRIT Gold Medalist.',
            contentHtml: `
              <h2>Hello, I’m Abhishek.</h2>
              <p><strong>Structural Engineer & Bureaucrat</strong></p>
              <p>Born in 1997 in Jeetpur to Sunil Prasad Chaurasiya and Rita Devi Chaurasiya, I spent my formative years in Kathmandu—completing schooling at Kathmandu Xavier’s Public School and higher secondary studies at Goldengate International College while travelling extensively across India. Early inspiration from the structural philosophy of Fazlur Rahman Khan drew me toward civil and structural engineering.</p>
              <p>Following strong performance in higher secondary school, I was nominated for a prestigious Government of India scholarship to pursue Civil Engineering at M.S. Ramaiah Institute of Technology (MSRIT), Bangalore. Graduating in the top 2% of my cohort, I was conferred the Civil Engineering Gold Medal alongside the Best Achiever Award, Best Student Award, Best Project Award, and Punctuality Award. Under Prof. Prashant Sunagar, I developed an analytical model for Particle Tuned Mass Dampers.</p>
              <p>I subsequently completed my M.Tech in Structural Engineering at the Indian Institute of Technology (IIT) Bombay in 2022, conducting thesis research on the performance assessment and seismic retrofit of torsionally irregular structures under Prof. Meera Raghunandan. After working with Spectrum Techno Consultants in Mumbai, I joined the Ministry of Urban Development, Government of Nepal, where I serve as a Government Engineer.</p>
              <p>Beyond structural engineering, I maintain an enduring interest in global macroeconomics, public debt, South Asian geopolitics, and financial literacy—having founded the fintech publication StartupBuzz at MSRIT and co-built SharezaNepal during my postgraduate years at IIT Bombay.</p>
            `,
            coverImage: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh-Rh1sGLcX14eVFeBueRUBaEac0iuDQbLv0pUAp5cMaDCAJV4V99mB1ITc51iIMqdPubADVmlrVtvJ4WSWADSoBPMAjELS4xjX5aPutnR6825QU-x9zjCwJ5PmeZ30ZQ/s800/29664941_1905707182836135_6914676814031836137_o.jpg',
            readingMinutes: 4,
          });
          return;
        }
      }
      setActivePost(currentPost);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [posts]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (isAdmin) {
          setEditorOpen((prev) => !prev);
        } else {
          setAuthModalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAdmin]);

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
    if (typeof window !== 'undefined' && post.url) {
      window.history.pushState({}, '', post.url);
    }
  };

  const handleCloseReader = () => {
    setActivePost(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
  };

  const openEditorForTab = (tab: EditorTab) => {
    clearPublishStatus();
    if (!isAdmin) {
      setEditorTab(tab);
      setAuthModalOpen(true);
      return;
    }
    setEditorTab(tab);
    setEditorOpen(true);
  };

  const handlePatLogin: typeof loginWithPat = async (config) => {
    const res = await loginWithPat(config);
    if (res.ok) {
      setAuthModalOpen(false);
      setEditorOpen(true);
    }
    return res;
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-[#141413]">
      <TopBar onEditNavigation={() => openEditorForTab('seo')} />

      {activePost ? (
        <main className="min-h-[85vh] bg-[#FBF9F5] py-12 px-4 sm:px-8 lg:px-12 text-[#141413]">
          <div className="mx-auto max-w-3xl rounded-xl border border-[#E4DFD4] bg-white p-6 sm:p-12 shadow-sm">
            <div className="mb-8 flex items-center justify-between border-b border-[#E4DFD4] pb-6">
              <button
                type="button"
                onClick={handleCloseReader}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#57534E] hover:text-[#141413]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Portfolio</span>
              </button>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#C8A25A]/10 px-3 py-1 text-xs font-medium text-[#8C6D28]">
                  {activePost.categories[0] || 'Article'}
                </span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#141413] mb-4">
              {activePost.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#78716C] mb-8 pb-6 border-b border-[#E4DFD4]">
              <span>{new Date(activePost.publishedAt).toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric'})}</span>
              <span>•</span>
              <span>{activePost.readingMinutes} min read</span>
              <span>•</span>
              <span>By Er. Abhishek Kumar Chaurasiya</span>
            </div>

            {activePost.coverImage && (
              <div className="mb-8 overflow-hidden rounded-lg bg-[#F5F2EA] border border-[#E4DFD4]">
                <img
                  src={activePost.coverImage}
                  alt={activePost.title}
                  className="w-full h-auto max-h-[420px] object-cover"
                />
              </div>
            )}

            <div className="prose prose-stone max-w-none text-justify text-[#292524] leading-relaxed">
              {renderSanitizedBloggerHtml(activePost.contentHtml || IMPORTED_POST_BODIES[activePost.id] || activePost.excerpt || '')}
            </div>

            <div className="mt-12 pt-8 border-t border-[#E4DFD4] flex items-center justify-between">
              <button
                type="button"
                onClick={handleCloseReader}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1220] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3A5F]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Homepage</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main>
          <HeroSection
            postCount={posts.length}
            onEditSection={() => openEditorForTab('hero')}
          />
          <AboutAndHonors onEditSection={() => openEditorForTab('about')} />
          <EngineeringPractice onEditSection={() => openEditorForTab('works')} />
          <CareerTimeline onEditSection={() => openEditorForTab('resume')} />
          <WritingArchive
            posts={posts}
            onSelectPost={handleSelectPost}
            onEditSection={() => openEditorForTab('colleagues')}
          />
          <EndorsementsAndContact
            onEditColleagues={() => openEditorForTab('colleagues')}
            onEditContact={() => openEditorForTab('contact')}
          />
        </main>
      )}

      <Footer onOpenAdmin={() => openEditorForTab('seo')} />

      {/* Admin-only quick floating status bar */}
      {isAdmin && !editorOpen && (
        <div className="fixed right-4 bottom-4 z-40 flex flex-wrap items-center gap-2 rounded-lg border border-[#C8A25A]/50 bg-[#090D16]/95 px-3 py-2 text-xs text-[#F8F6F0] shadow-xl backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />
          <span className="font-medium text-[#CBD5E1]">Admin Mode</span>
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="inline-flex items-center gap-1 rounded bg-[#C8A25A] px-2.5 py-1 font-semibold text-[#090D16] hover:bg-[#DFBE7D]"
          >
            <PenSquare className="h-3 w-3" aria-hidden="true" />
            <span>Open Editor</span>
          </button>
          <button
            type="button"
            onClick={() => openEditorForTab('sync')}
            className="inline-flex items-center gap-1 rounded border border-[#C8A25A]/40 bg-[#C8A25A]/10 px-2.5 py-1 font-semibold text-[#E5C687] hover:border-[#C8A25A]"
          >
            <FolderSync className="h-3 w-3" aria-hidden="true" />
            <span>Sync GitHub</span>
          </button>
          <button
            type="button"
            disabled={isPublishing}
            onClick={() => saveAndPublish(content)}
            className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 font-semibold text-[#F8F6F0] hover:border-[#C8A25A] disabled:opacity-50"
          >
            <Save className="h-3 w-3 text-[#C8A25A]" aria-hidden="true" />
            <span>{isPublishing ? 'Publishing...' : 'Publish Live'}</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            aria-label="Logout admin session"
            title="Logout admin session"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/15 text-[#94A3B8] hover:border-[#F87171] hover:text-[#FCA5A5]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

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

      {authModalOpen && (
        <Suspense fallback={null}>
          <AdminAuthModal
            open={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            onLogin={handlePatLogin}
          />
        </Suspense>
      )}

      {isAdmin && editorOpen && (
        <Suspense fallback={null}>
          <AdminEditorDrawer
            open={editorOpen}
            activeTab={editorTab}
            content={content}
            adminConfig={adminConfig}
            workspaceSyncAvailable={workspaceSyncAvailable}
            isPublishing={isPublishing}
            isSyncingFromGitHub={isSyncingFromGitHub}
            publishStatus={publishStatus}
            onTabChange={setEditorTab}
            onClose={() => setEditorOpen(false)}
            onUpdatePreview={updateContentPreview}
            onPublish={saveAndPublish}
            onScanGitHub={scanGitHubChanges}
            onSyncFromGitHub={syncAllFromGitHub}
            onLogout={() => {
              logoutAdmin();
              setEditorOpen(false);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteContentProvider>
        <AppContent />
      </SiteContentProvider>
    </MotionConfig>
  );
}
