import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  CheckCircle2,
  Download,
  FolderSync,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {SiteContent} from '../types/siteContent';
import {readOptimizedUploadDataUrl, resolveSiteAssetUrl} from '../utils/assetResolver';
import {convertPortraitToTransparent} from '../utils/portraitCutout';
import {
  AdminRepoConfig,
  GitHubSyncApplyResult,
  GitHubSyncPreview,
  PublishResult,
} from '../services/sitePublishing';

export type EditorTab =
  | 'seo'
  | 'hero'
  | 'about'
  | 'works'
  | 'resume'
  | 'colleagues'
  | 'contact'
  | 'sync';

interface AdminEditorDrawerProps {
  open: boolean;
  activeTab: EditorTab;
  content: SiteContent;
  adminConfig: AdminRepoConfig | null;
  workspaceSyncAvailable: boolean;
  isPublishing: boolean;
  isSyncingFromGitHub: boolean;
  publishStatus: {type: 'idle' | 'success' | 'error'; message: string};
  onTabChange: (tab: EditorTab) => void;
  onClose: () => void;
  onUpdatePreview: (next: SiteContent) => void;
  onPublish: (next: SiteContent) => Promise<PublishResult>;
  onScanGitHub: () => Promise<GitHubSyncPreview>;
  onSyncFromGitHub: (deleteRemoved?: boolean) => Promise<GitHubSyncApplyResult>;
  onLogout: () => void;
}

const TABS: Array<{id: EditorTab; label: string}> = [
  {id: 'seo', label: 'SEO & Brand'},
  {id: 'hero', label: 'Hero'},
  {id: 'about', label: 'About'},
  {id: 'works', label: 'Works'},
  {id: 'resume', label: 'Resume'},
  {id: 'colleagues', label: 'Writing & Peers'},
  {id: 'contact', label: 'Contact & Footer'},
  {id: 'sync', label: 'GitHub Sync'},
];

const SLIDE_GRADIENTS = [
  {
    label: 'Royal Blue → Rose',
    gradientClass: 'from-[#1D4ED8] via-[#6D28D9] to-[#DB2777]',
    accentBarClass: 'bg-gradient-to-r from-[#2563EB] to-[#DB2777]',
  },
  {
    label: 'Emerald → Sapphire',
    gradientClass: 'from-[#047857] via-[#0D9488] to-[#2563EB]',
    accentBarClass: 'bg-gradient-to-r from-[#059669] to-[#2563EB]',
  },
  {
    label: 'Amber → Violet',
    gradientClass: 'from-[#B45309] via-[#E11D48] to-[#7C3AED]',
    accentBarClass: 'bg-gradient-to-r from-[#D97706] to-[#E11D48]',
  },
  {
    label: 'Indigo → Amber',
    gradientClass: 'from-[#4338CA] via-[#9333EA] to-[#D97706]',
    accentBarClass: 'bg-gradient-to-r from-[#4F46E5] to-[#D97706]',
  },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return readOptimizedUploadDataUrl(file);
}

const inputCls =
  'mt-1 w-full rounded-md border border-white/15 bg-[#090D16] px-3 py-2 text-xs text-[#F8F6F0] placeholder-[#64748B] focus:border-[#C8A25A] focus:outline-none';
const labelCls = 'block text-[11px] font-semibold text-[#CBD5E1]';
const cardCls = 'space-y-3 rounded-lg border border-white/10 bg-[#131C2E] p-4';

export const AdminEditorDrawer: React.FC<AdminEditorDrawerProps> = ({
  open,
  activeTab,
  content,
  adminConfig,
  workspaceSyncAvailable,
  isPublishing,
  isSyncingFromGitHub,
  publishStatus,
  onTabChange,
  onClose,
  onUpdatePreview,
  onPublish,
  onScanGitHub,
  onSyncFromGitHub,
  onLogout,
}) => {
  const [draft, setDraft] = useState<SiteContent>(content);
  const draftRef = useRef<SiteContent>(content);
  const [processingHeroImg, setProcessingHeroImg] = useState(false);
  const [scanningSync, setScanningSync] = useState(false);
  const [syncPreview, setSyncPreview] = useState<GitHubSyncPreview | null>(null);
  const [syncApplyResult, setSyncApplyResult] = useState<GitHubSyncApplyResult | null>(null);
  const [deleteRemovedFiles, setDeleteRemovedFiles] = useState(false);

  useEffect(() => {
    draftRef.current = content;
    setDraft(content);
  }, [content]);

  const handleScanSync = async () => {
    setScanningSync(true);
    setSyncApplyResult(null);
    const preview = await onScanGitHub();
    setSyncPreview(preview);
    setScanningSync(false);
  };

  useEffect(() => {
    if (open && activeTab === 'sync' && workspaceSyncAvailable && !syncPreview && !scanningSync) {
      void handleScanSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeTab, workspaceSyncAvailable]);

  const applyDraft = (updater: (prev: SiteContent) => SiteContent) => {
    const next = updater(draftRef.current);
    draftRef.current = next;
    setDraft(next);
    onUpdatePreview(next);
  };

  const handleHeroPortraitFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingHeroImg(true);
    try {
      const result = await convertPortraitToTransparent(file, {
        sensitivity: 38,
        featherPasses: 2,
        monochrome: draft.hero.portraitFinish === 'monochrome',
        bottomFade: true,
      });
      applyDraft((prev) => ({
        ...prev,
        hero: {...prev.hero, portraitImage: result.dataUrl},
      }));
    } finally {
      setProcessingHeroImg(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          className="fixed inset-0 z-50 flex justify-end bg-[#05080E]/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Website Content Editor"
            initial={{x: '100%'}}
            animate={{x: 0}}
            exit={{x: '100%'}}
            transition={{type: 'spring', stiffness: 320, damping: 32}}
            className="flex h-full w-full max-w-2xl flex-col border-l border-white/15 bg-[#0B111E] text-[#F8F6F0] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-[#F8F6F0]">
                  Content &amp; SEO Editor
                </h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Live preview updates immediately. Click Publish Live to commit permanently.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTabChange('sync');
                    if (workspaceSyncAvailable) {
                      void handleScanSync();
                    }
                  }}
                  title="Load and sync changes from GitHub"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#C8A25A]/40 bg-[#C8A25A]/10 px-3 py-1 text-xs font-medium text-[#E5C687] hover:border-[#C8A25A] hover:bg-[#C8A25A]/20"
                >
                  <FolderSync className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sync GitHub</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Sign out of Admin"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-white/15 px-3 py-1 text-xs font-medium text-[#CBD5E1] hover:border-[#F87171] hover:text-[#FCA5A5]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close editor"
                  className="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 text-[#CBD5E1] hover:border-[#C8A25A] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-[#090D16] px-5 py-2.5">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#C8A25A] text-[#090D16]'
                        : 'bg-white/5 text-[#CBD5E1] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* TAB 1: SEO & BRAND */}
              {activeTab === 'seo' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Search Engine Optimization (Dynamic Meta &amp; Schema)
                    </h3>
                    <div>
                      <label className={labelCls}>Page Title (&lt;title&gt;)</label>
                      <input
                        type="text"
                        value={draft.seo.title}
                        onChange={(e) =>
                          applyDraft((p) => ({...p, seo: {...p.seo, title: e.target.value}}))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Meta Description</label>
                      <textarea
                        rows={3}
                        value={draft.seo.description}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            seo: {...p.seo, description: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>SEO Keywords (comma-separated)</label>
                      <textarea
                        rows={2}
                        value={draft.seo.keywords}
                        onChange={(e) =>
                          applyDraft((p) => ({...p, seo: {...p.seo, keywords: e.target.value}}))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Author Name</label>
                        <input
                          type="text"
                          value={draft.seo.author}
                          onChange={(e) =>
                            applyDraft((p) => ({...p, seo: {...p.seo, author: e.target.value}}))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Canonical Site URL</label>
                        <input
                          type="url"
                          value={draft.seo.siteUrl}
                          onChange={(e) =>
                            applyDraft((p) => ({...p, seo: {...p.seo, siteUrl: e.target.value}}))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Schema Job Title</label>
                        <input
                          type="text"
                          value={draft.seo.jobTitle}
                          onChange={(e) =>
                            applyDraft((p) => ({...p, seo: {...p.seo, jobTitle: e.target.value}}))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Schema Organization</label>
                        <input
                          type="text"
                          value={draft.seo.worksFor}
                          onChange={(e) =>
                            applyDraft((p) => ({...p, seo: {...p.seo, worksFor: e.target.value}}))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>OpenGraph Social Image URL</label>
                      <input
                        type="url"
                        value={draft.seo.ogImage}
                        onChange={(e) =>
                          applyDraft((p) => ({...p, seo: {...p.seo, ogImage: e.target.value}}))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Navigation Bar &amp; Identity
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Menu Brand Wordmark</label>
                        <input
                          type="text"
                          value={draft.brand.navWordmark}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              brand: {...p.brand, navWordmark: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Full Name</label>
                        <input
                          type="text"
                          value={draft.brand.fullName}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              brand: {...p.brand, fullName: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>CV Button Label</label>
                        <input
                          type="text"
                          value={draft.brand.cvButtonLabel}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              brand: {...p.brand, cvButtonLabel: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>CV Download URL</label>
                        <input
                          type="url"
                          value={draft.brand.cvDownloadUrl}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              brand: {...p.brand, cvDownloadUrl: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between">
                        <span className={labelCls}>Menu Links</span>
                        <button
                          type="button"
                          onClick={() =>
                            applyDraft((p) => ({
                              ...p,
                              navigation: [
                                ...p.navigation,
                                {id: `nav-${Date.now()}`, label: 'Section', href: '#top'},
                              ],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                        >
                          <Plus className="h-3 w-3" /> Add Link
                        </button>
                      </div>
                      {draft.navigation.map((nav, idx) => (
                        <div key={nav.id} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={nav.label}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                navigation: p.navigation.map((n, i) =>
                                  i === idx ? {...n, label: e.target.value} : n
                                ),
                              }))
                            }
                            className={`${inputCls} col-span-5 mt-0`}
                            placeholder="Label"
                          />
                          <input
                            type="text"
                            value={nav.href}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                navigation: p.navigation.map((n, i) =>
                                  i === idx ? {...n, href: e.target.value} : n
                                ),
                              }))
                            }
                            className={`${inputCls} col-span-6 mt-0`}
                            placeholder="#section"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              applyDraft((p) => ({
                                ...p,
                                navigation: p.navigation.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove nav link"
                            className="col-span-1 flex items-center justify-center rounded border border-white/10 text-[#94A3B8] hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: HERO */}
              {activeTab === 'hero' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Hero Portrait &amp; Transparency
                    </h3>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-28 w-24 shrink-0 items-end justify-center overflow-hidden rounded border border-white/15 bg-[#EDF0FA]">
                        <img
                          src={resolveSiteAssetUrl(draft.hero.portraitImage)}
                          alt="Hero cutout"
                          className={`h-full w-full object-contain ${
                            draft.hero.portraitFinish === 'monochrome'
                              ? 'grayscale contrast-[1.08]'
                              : draft.hero.portraitFinish === 'duotone'
                              ? 'grayscale sepia-[0.22] contrast-[1.06]'
                              : 'saturate-[0.94]'
                          }`}
                        />
                      </div>

                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-[#C8A25A] bg-[#090D16] px-4 py-2 text-xs font-semibold text-[#F8F6F0] hover:bg-[#131C2E]">
                            <Upload className="h-3.5 w-3.5 text-[#C8A25A]" />
                            <span>
                              {processingHeroImg
                                ? 'Converting to Transparent...'
                                : 'Upload New Hero Photo (Auto-Transparent)'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleHeroPortraitFile}
                              className="hidden"
                            />
                          </label>
                          {draft.hero.portraitImage !== 'preset:hero-cutout' && (
                            <button
                              type="button"
                              onClick={() =>
                                applyDraft((p) => ({
                                  ...p,
                                  hero: {...p.hero, portraitImage: 'preset:hero-cutout'},
                                }))
                              }
                              className="rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#C8A25A] hover:text-white"
                            >
                              Reset Default
                            </button>
                          )}
                        </div>

                        <div>
                          <label className={labelCls}>Portrait Color Treatment</label>
                          <select
                            value={draft.hero.portraitFinish}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                hero: {
                                  ...p.hero,
                                  portraitFinish: e.target.value as
                                    | 'monochrome'
                                    | 'natural'
                                    | 'duotone',
                                },
                              }))
                            }
                            className={inputCls}
                          >
                            <option value="monochrome">High-Contrast Monochrome (Marrakesh)</option>
                            <option value="natural">Soft Natural Studio Color</option>
                            <option value="duotone">Warm Architectural Tone</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Hero Text &amp; Action
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Top Coordinates Text</label>
                        <input
                          type="text"
                          value={draft.hero.coordinates}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {...p.hero, coordinates: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Greeting Eyebrow</label>
                        <input
                          type="text"
                          value={draft.hero.greetingEyebrow}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {...p.hero, greetingEyebrow: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Hero Display Name</label>
                        <input
                          type="text"
                          value={draft.hero.displayName}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {...p.hero, displayName: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Primary CTA Label</label>
                        <input
                          type="text"
                          value={draft.hero.ctaLabel}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {...p.hero, ctaLabel: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>About Me Button Label</label>
                        <input
                          type="text"
                          value={draft.hero.aboutCtaLabel ?? 'About Me'}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {...p.hero, aboutCtaLabel: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>About Me Page URL</label>
                        <input
                          type="url"
                          value={
                            draft.hero.aboutCtaUrl ??
                            'https://www.achaurasiya.com.np/p/about-abhishek-chaurasiya.html'
                          }
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {...p.hero, aboutCtaUrl: e.target.value},
                            }))
                          }
                          placeholder="https://www.achaurasiya.com.np/p/about-abhishek-chaurasiya.html"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Summary Bio</label>
                      <textarea
                        rows={3}
                        value={draft.hero.summaryBio}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            hero: {...p.hero, summaryBio: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                        Animated Role Slides Over Hero Photo
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          applyDraft((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              roleSlides: [
                                ...p.hero.roleSlides,
                                {
                                  id: `role-${Date.now()}`,
                                  title: 'New Role',
                                  subtitle: 'Role description',
                                  ...SLIDE_GRADIENTS[0],
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                      >
                        <Plus className="h-3 w-3" /> Add Slide
                      </button>
                    </div>
                    {draft.hero.roleSlides.map((slide, idx) => (
                      <div key={slide.id} className="space-y-2 rounded border border-white/10 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                hero: {
                                  ...p.hero,
                                  roleSlides: p.hero.roleSlides.map((s, i) =>
                                    i === idx ? {...s, title: e.target.value} : s
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} mt-0`}
                            placeholder="Role title"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              applyDraft((p) => ({
                                ...p,
                                hero: {
                                  ...p.hero,
                                  roleSlides: p.hero.roleSlides.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="p-1.5 text-[#94A3B8] hover:text-[#FCA5A5]"
                            aria-label="Remove slide"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={slide.subtitle}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                roleSlides: p.hero.roleSlides.map((s, i) =>
                                  i === idx ? {...s, subtitle: e.target.value} : s
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Subtitle"
                        />
                        <select
                          value={slide.gradientClass}
                          onChange={(e) => {
                            const preset =
                              SLIDE_GRADIENTS.find((g) => g.gradientClass === e.target.value) ||
                              SLIDE_GRADIENTS[0];
                            applyDraft((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                roleSlides: p.hero.roleSlides.map((s, i) =>
                                  i === idx
                                    ? {
                                        ...s,
                                        gradientClass: preset.gradientClass,
                                        accentBarClass: preset.accentBarClass,
                                      }
                                    : s
                                ),
                              },
                            }));
                          }}
                          className={inputCls}
                        >
                          {SLIDE_GRADIENTS.map((g) => (
                            <option key={g.label} value={g.gradientClass}>
                              {g.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Metrics &amp; Marquee Ribbon
                    </h3>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {draft.hero.metrics.map((metric, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={metric.value}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                hero: {
                                  ...p.hero,
                                  metrics: p.hero.metrics.map((m, i) =>
                                    i === idx ? {...m, value: e.target.value} : m
                                  ),
                                },
                              }))
                            }
                            placeholder="e.g. 200+"
                            className={`${inputCls} col-span-4 mt-0`}
                          />
                          <input
                            type="text"
                            value={metric.label}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                hero: {
                                  ...p.hero,
                                  metrics: p.hero.metrics.map((m, i) =>
                                    i === idx ? {...m, label: e.target.value} : m
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-8 mt-0`}
                          />
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className={labelCls}>Marquee Items (one per line)</label>
                      <textarea
                        rows={4}
                        value={draft.hero.marqueeItems.join('\n')}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              marqueeItems: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: ABOUT */}
              {activeTab === 'about' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      About Header &amp; Biography
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Eyebrow</label>
                        <input
                          type="text"
                          value={draft.about.eyebrow}
                          onChange={(e) =>
                            applyDraft((p) => ({...p, about: {...p.about, eyebrow: e.target.value}}))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Heading</label>
                        <input
                          type="text"
                          value={draft.about.heading}
                          onChange={(e) =>
                            applyDraft((p) => ({...p, about: {...p.about, heading: e.target.value}}))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Pronunciation</label>
                        <input
                          type="text"
                          value={draft.about.pronunciation}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, pronunciation: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Subtitle</label>
                        <input
                          type="text"
                          value={draft.about.subtitle}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, subtitle: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between">
                        <span className={labelCls}>Biography Paragraphs</span>
                        <button
                          type="button"
                          onClick={() =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, paragraphs: [...p.about.paragraphs, '']},
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                        >
                          <Plus className="h-3 w-3" /> Add Paragraph
                        </button>
                      </div>
                      {draft.about.paragraphs.map((para, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <textarea
                            rows={3}
                            value={para}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  paragraphs: p.about.paragraphs.map((item, i) =>
                                    i === idx ? e.target.value : item
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} mt-0`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              applyDraft((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  paragraphs: p.about.paragraphs.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="mt-1 p-1.5 text-[#94A3B8] hover:text-[#FCA5A5]"
                            aria-label="Remove paragraph"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Drafting Figure &amp; Mentor Highlights
                    </h3>
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveSiteAssetUrl(draft.about.figureImage)}
                        alt={draft.about.figureImageAlt}
                        className="h-16 w-24 rounded object-cover"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-[#090D16] px-3 py-2 text-xs font-semibold hover:border-[#C8A25A]">
                        <Upload className="h-3.5 w-3.5 text-[#C8A25A]" />
                        <span>Replace Image</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await readFileAsDataUrl(f);
                            applyDraft((p) => ({...p, about: {...p.about, figureImage: url}}));
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Caption</label>
                        <input
                          type="text"
                          value={draft.about.figureCaption}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, figureCaption: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Badge Tag</label>
                        <input
                          type="text"
                          value={draft.about.figureTag}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, figureTag: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    {draft.about.highlights.map((hl, idx) => (
                      <div key={hl.id} className="grid grid-cols-1 gap-2 rounded border border-white/10 p-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={hl.eyebrow}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                highlights: p.about.highlights.map((h, i) =>
                                  i === idx ? {...h, eyebrow: e.target.value} : h
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} mt-0`}
                        />
                        <input
                          type="text"
                          value={hl.title}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                highlights: p.about.highlights.map((h, i) =>
                                  i === idx ? {...h, title: e.target.value} : h
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} mt-0`}
                        />
                        <input
                          type="text"
                          value={hl.subtitle}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                highlights: p.about.highlights.map((h, i) =>
                                  i === idx ? {...h, subtitle: e.target.value} : h
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} mt-0`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                        Personal Dossier Details
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          applyDraft((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              dossier: [
                                ...p.about.dossier,
                                {id: `d-${Date.now()}`, label: 'Field', value: 'Value'},
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                      >
                        <Plus className="h-3 w-3" /> Add Field
                      </button>
                    </div>
                    {draft.about.dossier.map((row, idx) => (
                      <div key={row.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={row.label}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                dossier: p.about.dossier.map((d, i) =>
                                  i === idx ? {...d, label: e.target.value} : d
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-4 mt-0`}
                        />
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                dossier: p.about.dossier.map((d, i) =>
                                  i === idx ? {...d, value: e.target.value} : d
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-7 mt-0`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            applyDraft((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                dossier: p.about.dossier.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="col-span-1 flex items-center justify-center text-[#94A3B8] hover:text-[#FCA5A5]"
                          aria-label="Delete field"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}

                    <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Primary CTA Label</label>
                        <input
                          type="text"
                          value={draft.about.primaryCtaLabel}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, primaryCtaLabel: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Secondary CTA Label</label>
                        <input
                          type="text"
                          value={draft.about.secondaryCtaLabel}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              about: {...p.about, secondaryCtaLabel: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: WORKS */}
              {activeTab === 'works' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Works Showcase Copy
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Eyebrow</label>
                        <input
                          type="text"
                          value={draft.worksSection.eyebrow}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {...p.worksSection, eyebrow: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Heading</label>
                        <input
                          type="text"
                          value={draft.worksSection.heading}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {...p.worksSection, heading: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea
                        rows={2}
                        value={draft.worksSection.description}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            worksSection: {...p.worksSection, description: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Waveform Strip Title</label>
                        <input
                          type="text"
                          value={draft.worksSection.waveformLabel}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {...p.worksSection, waveformLabel: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Waveform Metric Tag</label>
                        <input
                          type="text"
                          value={draft.worksSection.waveformTag}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {...p.worksSection, waveformTag: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Engineering Case Studies ({draft.worksSection.items.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        applyDraft((p) => ({
                          ...p,
                          worksSection: {
                            ...p.worksSection,
                            items: [
                              ...p.worksSection.items,
                              {
                                id: `work-${Date.now()}`,
                                index: `0${p.worksSection.items.length + 1}`,
                                title: 'New Engineering Case Study',
                                category: 'Seismic Research',
                                year: String(new Date().getFullYear()),
                                institution: 'Institution / Ministry',
                                advisorOrRole: 'Role / Guidance',
                                image: 'preset:hero-atrium',
                                imageAlt: 'Structural project showcase',
                                summary: 'Project summary...',
                                methodology: ['Key step or methodology detail'],
                                deliverables: 'Deliverables summary',
                              },
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded bg-[#C8A25A] px-3 py-1.5 text-xs font-semibold text-[#090D16]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Case Study
                    </button>
                  </div>

                  {draft.worksSection.items.map((work, idx) => (
                    <div key={work.id} className={cardCls}>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-xs font-semibold text-[#C8A25A]">
                          Case Study #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="text-xs text-[#FCA5A5] hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <img
                          src={resolveSiteAssetUrl(work.image)}
                          alt={work.title}
                          className="h-14 w-20 rounded object-cover"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-[#090D16] px-3 py-1.5 text-xs font-semibold hover:border-[#C8A25A]">
                          <Upload className="h-3.5 w-3.5 text-[#C8A25A]" />
                          <span>Upload Cover</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await readFileAsDataUrl(f);
                              applyDraft((p) => ({
                                ...p,
                                worksSection: {
                                  ...p.worksSection,
                                  items: p.worksSection.items.map((item, i) =>
                                    i === idx ? {...item, image: url} : item
                                  ),
                                },
                              }));
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <input
                        type="text"
                        value={work.title}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            worksSection: {
                              ...p.worksSection,
                              items: p.worksSection.items.map((item, i) =>
                                i === idx ? {...item, title: e.target.value} : item
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                        placeholder="Title"
                      />

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <select
                          value={work.category}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        category: e.target.value as
                                          | 'Seismic Research'
                                          | 'Public Infrastructure'
                                          | 'Digital Platforms',
                                      }
                                    : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="Seismic Research">Seismic Research</option>
                          <option value="Public Infrastructure">Public Infrastructure</option>
                          <option value="Digital Platforms">Digital Platforms</option>
                        </select>
                        <input
                          type="text"
                          value={work.year}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx ? {...item, year: e.target.value} : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Year"
                        />
                        <input
                          type="text"
                          value={work.index}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx ? {...item, index: e.target.value} : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Index (01)"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={work.institution}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx ? {...item, institution: e.target.value} : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Institution"
                        />
                        <input
                          type="text"
                          value={work.advisorOrRole}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx ? {...item, advisorOrRole: e.target.value} : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Advisor / Role"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={work.summary}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            worksSection: {
                              ...p.worksSection,
                              items: p.worksSection.items.map((item, i) =>
                                i === idx ? {...item, summary: e.target.value} : item
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                        placeholder="Summary"
                      />

                      <textarea
                        rows={2}
                        value={work.methodology.join('\n')}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            worksSection: {
                              ...p.worksSection,
                              items: p.worksSection.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      methodology: e.target.value
                                        .split('\n')
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                        placeholder="Methodology points (one per line)"
                      />

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={work.deliverables}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx ? {...item, deliverables: e.target.value} : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Deliverables"
                        />
                        <input
                          type="url"
                          value={work.externalUrl || ''}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              worksSection: {
                                ...p.worksSection,
                                items: p.worksSection.items.map((item, i) =>
                                  i === idx ? {...item, externalUrl: e.target.value || undefined} : item
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Optional External Link"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 5: RESUME */}
              {activeTab === 'resume' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Resume Header &amp; Core Radial Rings
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={draft.resume.eyebrow}
                        onChange={(e) =>
                          applyDraft((p) => ({...p, resume: {...p.resume, eyebrow: e.target.value}}))
                        }
                        className={inputCls}
                        placeholder="Eyebrow"
                      />
                      <input
                        type="text"
                        value={draft.resume.heading}
                        onChange={(e) =>
                          applyDraft((p) => ({...p, resume: {...p.resume, heading: e.target.value}}))
                        }
                        className={inputCls}
                        placeholder="Heading"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={draft.resume.description}
                      onChange={(e) =>
                        applyDraft((p) => ({
                          ...p,
                          resume: {...p.resume, description: e.target.value},
                        }))
                      }
                      className={inputCls}
                    />

                    {draft.resume.radialSkills.map((ring, idx) => (
                      <div key={ring.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={ring.label}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                radialSkills: p.resume.radialSkills.map((r, i) =>
                                  i === idx ? {...r, label: e.target.value} : r
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-5 mt-0`}
                        />
                        <input
                          type="text"
                          value={ring.sub}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                radialSkills: p.resume.radialSkills.map((r, i) =>
                                  i === idx ? {...r, sub: e.target.value} : r
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-5 mt-0`}
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={ring.level}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                radialSkills: p.resume.radialSkills.map((r, i) =>
                                  i === idx ? {...r, level: Number(e.target.value)} : r
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-2 mt-0`}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Education & Experience Editors */}
                  {(['education', 'experience'] as const).map((groupKey) => (
                    <div key={groupKey} className={cardCls}>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                          {groupKey === 'education' ? 'Education' : 'Work Experience'}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                [groupKey]: [
                                  ...p.resume[groupKey],
                                  {
                                    id: `${groupKey}-${Date.now()}`,
                                    roleOrDegree: 'New Entry',
                                    organization: 'Organization',
                                    location: 'Location',
                                    period: '2025',
                                    logoUrl: '',
                                    summary: 'Summary details...',
                                    highlights: ['Key milestone'],
                                  },
                                ],
                              },
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                        >
                          <Plus className="h-3 w-3" /> Add Entry
                        </button>
                      </div>

                      {draft.resume[groupKey].map((item, idx) => (
                        <div key={item.id} className="space-y-2 rounded border border-white/10 p-3">
                          <div className="flex justify-between gap-2">
                            <input
                              type="text"
                              value={item.roleOrDegree}
                              onChange={(e) =>
                                applyDraft((p) => ({
                                  ...p,
                                  resume: {
                                    ...p.resume,
                                    [groupKey]: p.resume[groupKey].map((entry, i) =>
                                      i === idx ? {...entry, roleOrDegree: e.target.value} : entry
                                    ),
                                  },
                                }))
                              }
                              className={`${inputCls} mt-0`}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                applyDraft((p) => ({
                                  ...p,
                                  resume: {
                                    ...p.resume,
                                    [groupKey]: p.resume[groupKey].filter((_, i) => i !== idx),
                                  },
                                }))
                              }
                              className="p-1.5 text-[#94A3B8] hover:text-[#FCA5A5]"
                              aria-label="Remove entry"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            {item.logoUrl ? (
                              <img
                                src={resolveSiteAssetUrl(item.logoUrl)}
                                alt={item.organization}
                                referrerPolicy="no-referrer"
                                className="h-10 w-10 shrink-0 rounded border border-white/15 bg-white object-contain p-1"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-white/15 bg-[#090D16] text-[10px] font-semibold text-[#94A3B8]">
                                Logo
                              </div>
                            )}
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-[#090D16] px-2.5 py-1.5 text-[11px] font-semibold hover:border-[#C8A25A]">
                              <Upload className="h-3 w-3 text-[#C8A25A]" />
                              <span>Upload Logo</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const url = await readFileAsDataUrl(f);
                                  applyDraft((p) => ({
                                    ...p,
                                    resume: {
                                      ...p.resume,
                                      [groupKey]: p.resume[groupKey].map((entry, i) =>
                                        i === idx ? {...entry, logoUrl: url} : entry
                                      ),
                                    },
                                  }));
                                }}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              value={item.logoUrl || ''}
                              onChange={(e) =>
                                applyDraft((p) => ({
                                  ...p,
                                  resume: {
                                    ...p.resume,
                                    [groupKey]: p.resume[groupKey].map((entry, i) =>
                                      i === idx ? {...entry, logoUrl: e.target.value} : entry
                                    ),
                                  },
                                }))
                              }
                              placeholder="Institution logo URL or preset:logo-..."
                              className={`${inputCls} mt-0 flex-1`}
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              value={item.organization}
                              onChange={(e) =>
                                applyDraft((p) => ({
                                  ...p,
                                  resume: {
                                    ...p.resume,
                                    [groupKey]: p.resume[groupKey].map((entry, i) =>
                                      i === idx ? {...entry, organization: e.target.value} : entry
                                    ),
                                  },
                                }))
                              }
                              className={`${inputCls} mt-0`}
                            />
                            <input
                              type="text"
                              value={item.location}
                              onChange={(e) =>
                                applyDraft((p) => ({
                                  ...p,
                                  resume: {
                                    ...p.resume,
                                    [groupKey]: p.resume[groupKey].map((entry, i) =>
                                      i === idx ? {...entry, location: e.target.value} : entry
                                    ),
                                  },
                                }))
                              }
                              className={`${inputCls} mt-0`}
                            />
                            <input
                              type="text"
                              value={item.period}
                              onChange={(e) =>
                                applyDraft((p) => ({
                                  ...p,
                                  resume: {
                                    ...p.resume,
                                    [groupKey]: p.resume[groupKey].map((entry, i) =>
                                      i === idx ? {...entry, period: e.target.value} : entry
                                    ),
                                  },
                                }))
                              }
                              className={`${inputCls} mt-0`}
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={item.summary}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  [groupKey]: p.resume[groupKey].map((entry, i) =>
                                    i === idx ? {...entry, summary: e.target.value} : entry
                                  ),
                                },
                              }))
                            }
                            className={inputCls}
                            placeholder="Summary"
                          />
                          <textarea
                            rows={2}
                            value={item.highlights.join('\n')}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  [groupKey]: p.resume[groupKey].map((entry, i) =>
                                    i === idx
                                      ? {
                                          ...entry,
                                          highlights: e.target.value
                                            .split('\n')
                                            .map((s) => s.trim())
                                            .filter(Boolean),
                                        }
                                      : entry
                                  ),
                                },
                              }))
                            }
                            className={inputCls}
                            placeholder="Highlights (one per line)"
                          />
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* Technical Focus Disciplines */}
                  <div className={cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                        Technical Disciplines Matrix ({draft.resume.focusAreas.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          applyDraft((p) => ({
                            ...p,
                            resume: {
                              ...p.resume,
                              focusAreas: [
                                ...p.resume.focusAreas,
                                {
                                  id: `focus-${Date.now()}`,
                                  index: `0${p.resume.focusAreas.length + 1}`,
                                  title: 'New Discipline',
                                  discipline: 'Engineering',
                                  description: 'Scope description...',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                      >
                        <Plus className="h-3 w-3" /> Add Discipline
                      </button>
                    </div>
                    {draft.resume.focusAreas.map((focus, idx) => (
                      <div key={focus.id || idx} className="space-y-2 rounded border border-white/10 p-3">
                        <div className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={focus.index}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  focusAreas: p.resume.focusAreas.map((f, i) =>
                                    i === idx ? {...f, index: e.target.value} : f
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-2 mt-0`}
                            placeholder="01"
                          />
                          <input
                            type="text"
                            value={focus.title}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  focusAreas: p.resume.focusAreas.map((f, i) =>
                                    i === idx ? {...f, title: e.target.value} : f
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-5 mt-0`}
                            placeholder="Title"
                          />
                          <input
                            type="text"
                            value={focus.discipline}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  focusAreas: p.resume.focusAreas.map((f, i) =>
                                    i === idx ? {...f, discipline: e.target.value} : f
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-4 mt-0`}
                            placeholder="Discipline"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  focusAreas: p.resume.focusAreas.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="col-span-1 flex items-center justify-center text-[#94A3B8] hover:text-[#FCA5A5]"
                            aria-label="Remove focus area"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={focus.description}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                focusAreas: p.resume.focusAreas.map((f, i) =>
                                  i === idx ? {...f, description: e.target.value} : f
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Description"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Competency Bars & Honors */}
                  <div className={cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                        Skill Bars &amp; Honors
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          applyDraft((p) => ({
                            ...p,
                            resume: {
                              ...p.resume,
                              honors: [
                                ...p.resume.honors,
                                {
                                  id: `honor-${Date.now()}`,
                                  title: 'New Award or Distinction',
                                  institution: 'Institution',
                                  year: String(new Date().getFullYear()),
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                      >
                        <Plus className="h-3 w-3" /> Add Honor
                      </button>
                    </div>
                    {draft.resume.competencyBars.map((bar, idx) => (
                      <div key={bar.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={bar.label}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                competencyBars: p.resume.competencyBars.map((b, i) =>
                                  i === idx ? {...b, label: e.target.value} : b
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-10 mt-0`}
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={bar.level}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              resume: {
                                ...p.resume,
                                competencyBars: p.resume.competencyBars.map((b, i) =>
                                  i === idx ? {...b, level: Number(e.target.value)} : b
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-2 mt-0`}
                        />
                      </div>
                    ))}
                    <div className="space-y-2 border-t border-white/10 pt-3">
                      {draft.resume.honors.map((honor, idx) => (
                        <div key={honor.id} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={honor.title}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  honors: p.resume.honors.map((h, i) =>
                                    i === idx ? {...h, title: e.target.value} : h
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-6 mt-0`}
                          />
                          <input
                            type="text"
                            value={honor.institution}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  honors: p.resume.honors.map((h, i) =>
                                    i === idx ? {...h, institution: e.target.value} : h
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-4 mt-0`}
                          />
                          <input
                            type="text"
                            value={honor.year}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  honors: p.resume.honors.map((h, i) =>
                                    i === idx ? {...h, year: e.target.value} : h
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-1 mt-0`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              applyDraft((p) => ({
                                ...p,
                                resume: {
                                  ...p.resume,
                                  honors: p.resume.honors.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="col-span-1 flex items-center justify-center text-[#94A3B8] hover:text-[#FCA5A5]"
                            aria-label="Remove honor"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: WRITING & COLLEAGUES */}
              {activeTab === 'colleagues' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Editorial Journal Section Copy
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={draft.writingSection.eyebrow}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            writingSection: {...p.writingSection, eyebrow: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={draft.writingSection.domainLabel}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            writingSection: {...p.writingSection, domainLabel: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <input
                      type="text"
                      value={draft.writingSection.heading}
                      onChange={(e) =>
                        applyDraft((p) => ({
                          ...p,
                          writingSection: {...p.writingSection, heading: e.target.value},
                        }))
                      }
                      className={inputCls}
                      placeholder="Writing section heading"
                    />
                    <input
                      type="text"
                      value={draft.writingSection.descriptionLead}
                      onChange={(e) =>
                        applyDraft((p) => ({
                          ...p,
                          writingSection: {...p.writingSection, descriptionLead: e.target.value},
                        }))
                      }
                      className={inputCls}
                      placeholder="Lead subtitle before domain label"
                    />
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                        Colleagues &amp; Collaborators ({draft.endorsementsSection.items.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          applyDraft((p) => ({
                            ...p,
                            endorsementsSection: {
                              ...p.endorsementsSection,
                              items: [
                                ...p.endorsementsSection.items,
                                {
                                  id: `peer-${Date.now()}`,
                                  name: 'Colleague Name',
                                  role: 'Title / Organization',
                                  quote: 'Endorsement quote...',
                                  initials: 'CN',
                                  photoUrl: '',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                      >
                        <Plus className="h-3 w-3" /> Add Colleague
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={draft.endorsementsSection.eyebrow}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            endorsementsSection: {
                              ...p.endorsementsSection,
                              eyebrow: e.target.value,
                            },
                          }))
                        }
                        className={inputCls}
                        placeholder="Eyebrow"
                      />
                      <input
                        type="text"
                        value={draft.endorsementsSection.heading}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            endorsementsSection: {
                              ...p.endorsementsSection,
                              heading: e.target.value,
                            },
                          }))
                        }
                        className={inputCls}
                        placeholder="Section heading"
                      />
                    </div>

                    {draft.endorsementsSection.items.map((peer, idx) => (
                      <div key={peer.id} className="space-y-2 rounded border border-white/10 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {peer.photoUrl ? (
                              <img
                                src={resolveSiteAssetUrl(peer.photoUrl)}
                                alt={peer.name}
                                referrerPolicy="no-referrer"
                                className="h-11 w-11 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C8A25A]/20 text-xs font-semibold text-[#C8A25A]">
                                {peer.initials}
                              </div>
                            )}
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-[#090D16] px-2.5 py-1.5 text-[11px] font-semibold hover:border-[#C8A25A]">
                              <Upload className="h-3 w-3 text-[#C8A25A]" />
                              <span>Upload Photo</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const url = await readFileAsDataUrl(f);
                                  applyDraft((p) => ({
                                    ...p,
                                    endorsementsSection: {
                                      ...p.endorsementsSection,
                                      items: p.endorsementsSection.items.map((it, i) =>
                                        i === idx ? {...it, photoUrl: url} : it
                                      ),
                                    },
                                  }));
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              applyDraft((p) => ({
                                ...p,
                                endorsementsSection: {
                                  ...p.endorsementsSection,
                                  items: p.endorsementsSection.items.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="p-1 text-[#94A3B8] hover:text-[#FCA5A5]"
                            aria-label="Remove colleague"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={peer.name}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                endorsementsSection: {
                                  ...p.endorsementsSection,
                                  items: p.endorsementsSection.items.map((it, i) =>
                                    i === idx ? {...it, name: e.target.value} : it
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-5 mt-0`}
                            placeholder="Name"
                          />
                          <input
                            type="text"
                            value={peer.role}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                endorsementsSection: {
                                  ...p.endorsementsSection,
                                  items: p.endorsementsSection.items.map((it, i) =>
                                    i === idx ? {...it, role: e.target.value} : it
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-5 mt-0`}
                            placeholder="Role"
                          />
                          <input
                            type="text"
                            value={peer.initials}
                            onChange={(e) =>
                              applyDraft((p) => ({
                                ...p,
                                endorsementsSection: {
                                  ...p.endorsementsSection,
                                  items: p.endorsementsSection.items.map((it, i) =>
                                    i === idx ? {...it, initials: e.target.value} : it
                                  ),
                                },
                              }))
                            }
                            className={`${inputCls} col-span-2 mt-0`}
                            placeholder="Initials"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={peer.quote}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              endorsementsSection: {
                                ...p.endorsementsSection,
                                items: p.endorsementsSection.items.map((it, i) =>
                                  i === idx ? {...it, quote: e.target.value} : it
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                          placeholder="Endorsement quote"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: CONTACT & FOOTER */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                      Correspondence &amp; Contact Information
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={draft.contact.eyebrow}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            contact: {...p.contact, eyebrow: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={draft.contact.heading}
                        onChange={(e) =>
                          applyDraft((p) => ({
                            ...p,
                            contact: {...p.contact, heading: e.target.value},
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={draft.contact.description}
                      onChange={(e) =>
                        applyDraft((p) => ({
                          ...p,
                          contact: {...p.contact, description: e.target.value},
                        }))
                      }
                      className={inputCls}
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Primary Email</label>
                        <input
                          type="email"
                          value={draft.contact.primaryEmail}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {...p.contact, primaryEmail: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Official Government Email</label>
                        <input
                          type="email"
                          value={draft.contact.governmentEmail}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {...p.contact, governmentEmail: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Phone</label>
                        <input
                          type="text"
                          value={draft.contact.phone}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {...p.contact, phone: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Address</label>
                        <input
                          type="text"
                          value={draft.contact.address}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {...p.contact, address: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                        Footer &amp; Social Profiles
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          applyDraft((p) => ({
                            ...p,
                            contact: {
                              ...p.contact,
                              socials: [
                                ...p.contact.socials,
                                {id: `soc-${Date.now()}`, label: 'Website', href: 'https://'},
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8A25A]"
                      >
                        <Plus className="h-3 w-3" /> Add Social Link
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Copyright Name</label>
                        <input
                          type="text"
                          value={draft.brand.copyrightName}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              brand: {...p.brand, copyrightName: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Footer Location</label>
                        <input
                          type="text"
                          value={draft.brand.footerLocation}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              brand: {...p.brand, footerLocation: e.target.value},
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    {draft.contact.socials.map((soc, idx) => (
                      <div key={soc.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={soc.label}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {
                                ...p.contact,
                                socials: p.contact.socials.map((s, i) =>
                                  i === idx ? {...s, label: e.target.value} : s
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-4 mt-0`}
                        />
                        <input
                          type="url"
                          value={soc.href}
                          onChange={(e) =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {
                                ...p.contact,
                                socials: p.contact.socials.map((s, i) =>
                                  i === idx ? {...s, href: e.target.value} : s
                                ),
                              },
                            }))
                          }
                          className={`${inputCls} col-span-7 mt-0`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            applyDraft((p) => ({
                              ...p,
                              contact: {
                                ...p.contact,
                                socials: p.contact.socials.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="col-span-1 flex items-center justify-center text-[#94A3B8] hover:text-[#FCA5A5]"
                          aria-label="Remove social link"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 8: GITHUB -> WORKSPACE SYNC */}
              {activeTab === 'sync' && (
                <div className="space-y-4">
                  <div className={cardCls}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                          Blogger XML Template
                        </h3>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          Download the latest Blogger XML theme file to upload under Blogger Theme → Edit HTML.
                        </p>
                      </div>
                      <a
                        href="./blogger-theme.xml"
                        download="blogger-theme.xml"
                        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded bg-[#C8A25A] px-3.5 py-2 text-xs font-semibold text-[#090D16] transition-colors hover:bg-[#DFBE7D]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download XML</span>
                      </a>
                    </div>
                  </div>

                  <div className={cardCls}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xs font-semibold tracking-wider text-[#C8A25A] uppercase">
                          GitHub Repository Two-Way Sync
                        </h3>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          {workspaceSyncAvailable
                            ? 'Pull any content edits, uploaded images, SEO updates, HTML, or code commits made in GitHub straight into this local workspace.'
                            : 'Pull the latest published site-content.json and uploaded assets from GitHub into this live editor.'}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 font-mono-tabular text-[10px] font-semibold uppercase ${
                          workspaceSyncAvailable
                            ? 'bg-[#064E3B]/70 text-[#6EE7B7]'
                            : 'bg-white/10 text-[#CBD5E1]'
                        }`}
                      >
                        {workspaceSyncAvailable ? 'Workspace Linked' : 'Content Sync Only'}
                      </span>
                    </div>

                    {adminConfig && (
                      <div className="grid grid-cols-1 gap-2 rounded border border-white/10 bg-[#090D16] p-3 text-xs sm:grid-cols-3">
                        <div>
                          <span className="text-[10px] text-[#64748B] uppercase">Repository</span>
                          <p className="font-mono-tabular font-medium text-[#F8F6F0]">
                            {adminConfig.owner}/{adminConfig.repo}
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#64748B] uppercase">Branch</span>
                          <p className="font-mono-tabular font-medium text-[#F8F6F0]">
                            {adminConfig.branch}
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#64748B] uppercase">Account</span>
                          <p className="font-mono-tabular font-medium text-[#F8F6F0]">
                            {adminConfig.username || adminConfig.owner}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {workspaceSyncAvailable && (
                        <button
                          type="button"
                          disabled={scanningSync || isSyncingFromGitHub}
                          onClick={() => void handleScanSync()}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#F8F6F0] transition-colors hover:border-[#C8A25A] disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${scanningSync ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                          />
                          <span>{scanningSync ? 'Scanning GitHub...' : 'Scan GitHub Changes'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isSyncingFromGitHub || scanningSync}
                        onClick={async () => {
                          const res = await onSyncFromGitHub(deleteRemovedFiles);
                          setSyncApplyResult(res);
                          if (res.ok && workspaceSyncAvailable) {
                            const updatedPreview = await onScanGitHub();
                            setSyncPreview(updatedPreview);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[#C8A25A] px-4 py-2 text-xs font-semibold text-[#090D16] transition-colors hover:bg-[#DFBE7D] disabled:opacity-50"
                      >
                        <FolderSync className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isSyncingFromGitHub
                            ? 'Syncing Changes...'
                            : workspaceSyncAvailable
                            ? 'Sync All Changes to Workspace'
                            : 'Load Latest Content from GitHub'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {workspaceSyncAvailable && syncPreview && (
                    <div className={cardCls}>
                      {!syncPreview.ok ? (
                        <p className="text-xs text-[#FCA5A5]">
                          {syncPreview.message || 'Unable to inspect repository changes.'}
                        </p>
                      ) : (
                        <>
                          {syncPreview.commit && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-tabular text-[10px] text-[#E5C687]">
                                    {syncPreview.commit.shortSha}
                                  </span>
                                  <span className="text-xs font-semibold text-[#F8F6F0]">
                                    {syncPreview.commit.message}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11px] text-[#94A3B8]">
                                  {syncPreview.commit.author} ·{' '}
                                  {new Date(syncPreview.commit.date).toLocaleString()}
                                </p>
                              </div>
                              <span
                                className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                                  syncPreview.inSync
                                    ? 'bg-[#064E3B]/70 text-[#6EE7B7]'
                                    : 'bg-[#78350F]/70 text-[#FDE68A]'
                                }`}
                              >
                                {syncPreview.inSync
                                  ? 'Workspace Up to Date'
                                  : `${
                                      (syncPreview.modified?.length || 0) +
                                      (syncPreview.added?.length || 0) +
                                      (syncPreview.deletedFromRemote?.length || 0)
                                    } Diff Item(s)`}
                              </span>
                            </div>
                          )}

                          {syncPreview.modified && syncPreview.modified.length > 0 && (
                            <div>
                              <h4 className="text-[11px] font-semibold text-[#FDE68A] uppercase">
                                Modified in GitHub ({syncPreview.modified.length})
                              </h4>
                              <ul className="mt-1.5 max-h-36 space-y-1 overflow-y-auto rounded border border-white/10 bg-[#090D16] p-2.5 font-mono-tabular text-[11px] text-[#CBD5E1]">
                                {syncPreview.modified.map((filePath) => (
                                  <li key={filePath} className="truncate">
                                    M · {filePath}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {syncPreview.added && syncPreview.added.length > 0 && (
                            <div>
                              <h4 className="text-[11px] font-semibold text-[#6EE7B7] uppercase">
                                New in GitHub ({syncPreview.added.length})
                              </h4>
                              <ul className="mt-1.5 max-h-36 space-y-1 overflow-y-auto rounded border border-white/10 bg-[#090D16] p-2.5 font-mono-tabular text-[11px] text-[#CBD5E1]">
                                {syncPreview.added.map((filePath) => (
                                  <li key={filePath} className="truncate">
                                    A · {filePath}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {syncPreview.deletedFromRemote &&
                            syncPreview.deletedFromRemote.length > 0 && (
                              <div>
                                <h4 className="text-[11px] font-semibold text-[#FCA5A5] uppercase">
                                  Only in Local Workspace ({syncPreview.deletedFromRemote.length})
                                </h4>
                                <ul className="mt-1.5 max-h-32 space-y-1 overflow-y-auto rounded border border-white/10 bg-[#090D16] p-2.5 font-mono-tabular text-[11px] text-[#94A3B8]">
                                  {syncPreview.deletedFromRemote.map((filePath) => (
                                    <li key={filePath} className="truncate">
                                      D · {filePath}
                                    </li>
                                  ))}
                                </ul>
                                <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-[#CBD5E1]">
                                  <input
                                    type="checkbox"
                                    checked={deleteRemovedFiles}
                                    onChange={(e) => setDeleteRemovedFiles(e.target.checked)}
                                    className="h-3.5 w-3.5 accent-[#C8A25A]"
                                  />
                                  <span>
                                    Also remove local files that were deleted in GitHub
                                  </span>
                                </label>
                              </div>
                            )}
                        </>
                      )}
                    </div>
                  )}

                  {syncApplyResult && (
                    <div
                      className={`space-y-2 rounded-lg border p-4 text-xs ${
                        syncApplyResult.ok
                          ? 'border-[#059669]/40 bg-[#064E3B]/35 text-[#A7F3D0]'
                          : 'border-[#DC2626]/40 bg-[#7F1D1D]/35 text-[#FECACA]'
                      }`}
                    >
                      <p className="font-semibold">{syncApplyResult.message}</p>
                      {syncApplyResult.ok && syncApplyResult.requiresReload && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-[#CBD5E1]">
                            Code or configuration files changed on disk. Reload the preview to run the updated bundle.
                          </span>
                          <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="inline-flex items-center gap-1.5 rounded bg-[#F8F6F0] px-3 py-1.5 text-xs font-semibold text-[#090D16] hover:bg-white"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reload App Preview</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Publish Footer Bar */}
            <div className="border-t border-white/10 bg-[#090D16] px-5 py-4">
              {publishStatus.type !== 'idle' && (
                <div
                  role="status"
                  className={`mb-3 flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium ${
                    publishStatus.type === 'success'
                      ? 'bg-[#064E3B]/60 text-[#6EE7B7]'
                      : 'bg-[#7F1D1D]/50 text-[#FCA5A5]'
                  }`}
                >
                  {publishStatus.type === 'success' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{publishStatus.message}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] rounded-md border border-white/15 px-4 py-2 text-xs font-semibold text-[#CBD5E1] hover:border-white/30"
                >
                  Done Previewing
                </button>
                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={() => onPublish(draft)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#C8A25A] px-5 py-2 text-xs font-semibold text-[#090D16] transition-colors hover:bg-[#DFBE7D] disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isPublishing ? 'Publishing Updates...' : 'Publish Live'}</span>
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
