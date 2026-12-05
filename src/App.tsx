import {lazy, Suspense, useCallback, useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {FolderSync, LogOut, PenSquare, Save} from 'lucide-react';
import {BlogPost, IMPORTED_POSTS} from './data/posts';
import {IMPORTED_PAGES} from './data/pages';
import {
  detectInitialPostFromLocation,
  fetchLiveBloggerPages,
  fetchLiveBloggerPosts,
  findItemByUrlOrSlug,
} from './services/bloggerSync';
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
import {StandaloneArticlePage} from './components/StandaloneArticlePage';
import type {EditorTab} from './components/AdminEditorDrawer';

const AdminAuthModal = lazy(() =>
  import('./components/AdminAuthModal').then((m) => ({default: m.AdminAuthModal}))
);
const AdminEditorDrawer = lazy(() =>
  import('./components/AdminEditorDrawer').then((m) => ({default: m.AdminEditorDrawer}))
);

function isSubpathHosted(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname.toLowerCase().endsWith('github.io') ||
    window.location.pathname.startsWith('/resume')
  );
}

function getHomePath(): string {
  if (typeof window === 'undefined') return '/';
  return isSubpathHosted() ? '/resume/' : '/';
}

function getSameOriginPostHref(post: BlogPost): string {
  const cleanSlug = post.slug.startsWith('/') ? post.slug : `/${post.slug}`;
  if (isSubpathHosted()) {
    return `/resume/?post=${encodeURIComponent(cleanSlug)}`;
  }
  return cleanSlug;
}

function safePushHistory(state: Record<string, unknown>, url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = window.location.pathname + window.location.search + window.location.hash;
    if (current !== url) {
      window.history.pushState(state, '', url);
    }
  } catch {
    // Ignore history errors in restricted sandbox frames
  }
}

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
  const [pages, setPages] = useState<BlogPost[]>(IMPORTED_PAGES);
  const [activePost, setActivePost] = useState<BlogPost | null>(() =>
    detectInitialPostFromLocation(IMPORTED_POSTS, IMPORTED_PAGES)
  );
  const [pendingScrollHash, setPendingScrollHash] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('seo');

  useEffect(() => {
    updateDocumentSeo(activePost, content);
  }, [activePost, content]);

  useEffect(() => {
    if (!activePost && pendingScrollHash) {
      const targetId = pendingScrollHash.replace(/^#/, '');
      setPendingScrollHash(null);
      window.requestAnimationFrame(() => {
        if (!targetId || targetId === 'top') {
          window.scrollTo({top: 0, behavior: 'smooth'});
        } else {
          const el = document.getElementById(targetId);
          el?.scrollIntoView({behavior: 'smooth'});
        }
      });
    }
  }, [activePost, pendingScrollHash]);

  useEffect(() => {
    const handlePopState = () => {
      const matched = detectInitialPostFromLocation(posts, pages);
      setActivePost(matched);
      if (!matched && typeof window !== 'undefined') {
        const hash = window.location.hash;
        if (hash) {
          setPendingScrollHash(hash);
        } else {
          window.scrollTo({top: 0, behavior: 'auto'});
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [posts, pages]);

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
      Promise.all([fetchLiveBloggerPosts(), fetchLiveBloggerPages()]).then(
        ([syncedPosts, syncedPages]) => {
          if (!active) return;
          setPosts(syncedPosts);
          setPages(syncedPages);
          setActivePost((current) => {
            if (current) {
              const refreshed = findItemByUrlOrSlug(current.slug, syncedPosts, syncedPages);
              return refreshed || current;
            }
            return detectInitialPostFromLocation(syncedPosts, syncedPages);
          });
        }
      );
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

    const timer = globalThis.setTimeout(runSync, 150);
    return () => {
      active = false;
      globalThis.clearTimeout(timer);
    };
  }, []);

  const handleSelectPost = useCallback((post: BlogPost) => {
    setActivePost(post);
    const targetHref = getSameOriginPostHref(post);
    safePushHistory({view: 'post', slug: post.slug}, targetHref);
  }, []);

  const handleCloseReader = useCallback(() => {
    setActivePost(null);
    safePushHistory({view: 'home'}, getHomePath());
    if (typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  }, []);

  const handleNavigateUrl = useCallback(
    (href: string): boolean => {
      const matched = findItemByUrlOrSlug(href, posts, pages);
      if (matched) {
        handleSelectPost(matched);
        return true;
      }
      return false;
    },
    [posts, pages, handleSelectPost]
  );

  const handleNavigateSection = useCallback(
    (hash: string) => {
      const normalizedHash = hash.startsWith('#') ? hash : `#${hash}`;
      const homeUrl = `${getHomePath()}${normalizedHash === '#top' ? '' : normalizedHash}`;

      if (activePost) {
        setActivePost(null);
        setPendingScrollHash(normalizedHash);
        safePushHistory({view: 'home', hash: normalizedHash}, homeUrl);
        return;
      }

      safePushHistory({view: 'home', hash: normalizedHash}, homeUrl);
      const targetId = normalizedHash.replace(/^#/, '');
      if (!targetId || targetId === 'top') {
        window.scrollTo({top: 0, behavior: 'smooth'});
      } else {
        document.getElementById(targetId)?.scrollIntoView({behavior: 'smooth'});
      }
    },
    [activePost]
  );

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
      <TopBar
        onEditNavigation={() => openEditorForTab('seo')}
        onNavigateUrl={handleNavigateUrl}
        onNavigateSection={handleNavigateSection}
      />

      {activePost ? (
        <StandaloneArticlePage
          post={activePost}
          posts={posts}
          getPostHref={getSameOriginPostHref}
          onClose={handleCloseReader}
          onSelectPost={handleSelectPost}
          onNavigateInternal={handleNavigateUrl}
        />
      ) : (
        <main>
          <HeroSection
            postCount={posts.length}
            onEditSection={() => openEditorForTab('hero')}
            onNavigateUrl={handleNavigateUrl}
          />
          <AboutAndHonors onEditSection={() => openEditorForTab('about')} />
          <EngineeringPractice onEditSection={() => openEditorForTab('works')} />
          <CareerTimeline onEditSection={() => openEditorForTab('resume')} />
          <WritingArchive
            posts={posts}
            getPostHref={getSameOriginPostHref}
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
