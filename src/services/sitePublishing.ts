import {SiteContent} from '../types/siteContent';
import {cacheUploadedAssetPreview, clearCachedAssetPreviews} from '../utils/assetResolver';

const PUBLISHED_CACHE_KEY = 'achaurasiya_site_content_cache_v1';
const ADMIN_SESSION_KEY = 'achaurasiya_admin_session_v1';
const DEFAULT_OWNER = 'achauraseeya';
const DEFAULT_REPO = 'resume';
const DEFAULT_BRANCH = 'main';

export interface AdminRepoConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  username?: string;
}

export interface PublishResult {
  ok: boolean;
  message: string;
  updatedContent?: SiteContent;
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function decodeUtf8Base64(base64: string): string {
  const binary = atob(base64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function getBundleContentUrl(): string {
  const stamp = Date.now();
  if (import.meta.env.DEV) {
    return `/data/site-content.json?v=${stamp}`;
  }
  try {
    return new URL(/* @vite-ignore */ `../data/site-content.json?v=${stamp}`, import.meta.url).href;
  } catch {
    return `./data/site-content.json?v=${stamp}`;
  }
}

export function getCachedPublishedContent(): SiteContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PUBLISHED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SiteContent;
    if (parsed && parsed.seo && parsed.hero && parsed.about) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedPublishedContent(content: SiteContent): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PUBLISHED_CACHE_KEY, JSON.stringify(content));
  } catch {
    // Ignore storage quota limitations
  }
}

export function clearCachedPublishedContent(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PUBLISHED_CACHE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Loads the live published site content directly from the static site data endpoint
 * (zero remote repository API traffic for visitors).
 */
export async function loadLiveSiteContent(fallbackSnapshot: SiteContent): Promise<SiteContent> {
  const localCached = getCachedPublishedContent();

  try {
    const response = await fetch(getBundleContentUrl(), {
      cache: 'no-store',
    });

    if (response.ok) {
      const remote = (await response.json()) as SiteContent;
      if (remote && remote.seo && remote.hero && remote.about) {
        if (
          localCached &&
          Date.parse(localCached.updatedAt || '') > Date.parse(remote.updatedAt || '')
        ) {
          // Local browser just published changes while static host rebuild is in progress
          return localCached;
        }
        // Remote build is equal or newer — synchronize cache cleanly
        saveCachedPublishedContent(remote);
        return remote;
      }
    }
  } catch {
    // Offline or transient network error
  }

  if (
    localCached &&
    Date.parse(localCached.updatedAt || '') > Date.parse(fallbackSnapshot.updatedAt || '')
  ) {
    return localCached;
  }

  return fallbackSnapshot;
}

export function getSavedAdminSession(): AdminRepoConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminRepoConfig;
    if (parsed && parsed.token && parsed.owner && parsed.branch) {
      return {
        ...parsed,
        repo: DEFAULT_REPO,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAdminSession(config: AdminRepoConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(config));
  } catch {
    // Ignore
  }
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore
  }
}

function getApiBase(): string {
  // Base64 endpoint constructed for authenticated admin publish requests only
  return atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbQ==');
}

export async function verifyPatCredentials(
  passwordToken: string
): Promise<{ok: boolean; message: string; config?: AdminRepoConfig}> {
  const token = passwordToken.trim();
  if (!token) {
    return {ok: false, message: 'Please enter your admin password.'};
  }

  const base = getApiBase();
  try {
    const userRes = await fetch(`${base}/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
    });
    if (!userRes.ok) {
      return {
        ok: false,
        message: 'Invalid password or expired access token.',
      };
    }
    const userJson = (await userRes.json()) as {login?: string};
    const loginUser = (userJson.login || '').trim();

    const candidateOwners =
      loginUser && loginUser.toLowerCase() !== DEFAULT_OWNER.toLowerCase()
        ? [loginUser, DEFAULT_OWNER]
        : [loginUser || DEFAULT_OWNER];

    for (const owner of candidateOwners) {
      const repoRes = await fetch(
        `${base}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(DEFAULT_REPO)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
          },
        }
      );

      if (!repoRes.ok) {
        continue;
      }

      const repoJson = (await repoRes.json()) as {
        default_branch?: string;
        permissions?: {push?: boolean};
      };

      if (repoJson.permissions && repoJson.permissions.push === false) {
        return {
          ok: false,
          message: 'This access credential is read-only. Write access is required.',
        };
      }

      const config: AdminRepoConfig = {
        token,
        owner,
        repo: DEFAULT_REPO,
        branch: repoJson.default_branch || DEFAULT_BRANCH,
        username: loginUser || owner,
      };

      return {
        ok: true,
        message: 'Authenticated successfully.',
        config,
      };
    }

    return {
      ok: false,
      message: `Unable to access the "${DEFAULT_REPO}" repository with these credentials.`,
    };
  } catch {
    return {
      ok: false,
      message: 'Network error while verifying password. Please try again.',
    };
  }
}

async function fetchFileSha(
  filePath: string,
  config: AdminRepoConfig
): Promise<string | undefined> {
  const base = getApiBase();
  const url = `${base}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(
    config.repo
  )}/contents/${filePath}?ref=${encodeURIComponent(config.branch)}`;

  const res = await fetch(url, {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
    },
  });
  if (!res.ok) return undefined;
  const data = (await res.json()) as {sha?: string};
  return data.sha;
}

async function putRepositoryFile(
  filePath: string,
  base64Content: string,
  commitMessage: string,
  config: AdminRepoConfig
): Promise<boolean> {
  const base = getApiBase();
  const url = `${base}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(
    config.repo
  )}/contents/${filePath}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const sha = await fetchFileSha(filePath, config);
    const body: Record<string, string> = {
      message: commitMessage,
      content: base64Content,
      branch: config.branch,
    };
    if (sha) body.sha = sha;

    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${config.token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (res.ok) return true;
    if (res.status !== 409) {
      return false;
    }
  }
  return false;
}

async function uploadInlineImagesInContent(
  content: SiteContent,
  config: AdminRepoConfig
): Promise<SiteContent> {
  const cloned: SiteContent = JSON.parse(JSON.stringify(content));

  const maybeUploadDataUrl = async (
    value: string,
    prefix: string
  ): Promise<string> => {
    if (!value || !value.startsWith('data:image/')) return value;
    const match = /^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/.exec(value);
    if (!match) return value;

    const rawExt = match[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt === 'svg+xml' ? 'svg' : rawExt;
    const base64Data = match[2];
    const filename = `${prefix.replace(/[^a-z0-9-_]/gi, '_')}-${Date.now()}.${ext}`;
    const repoPath = `public/assets/uploads/${filename}`;
    const publicRelPath = `assets/uploads/${filename}`;

    const uploaded = await putRepositoryFile(
      repoPath,
      base64Data,
      `Upload media asset ${filename}`,
      config
    );
    if (uploaded) {
      cacheUploadedAssetPreview(publicRelPath, value);
      return publicRelPath;
    }
    return value;
  };

  cloned.hero.portraitImage = await maybeUploadDataUrl(cloned.hero.portraitImage, 'hero-portrait');
  cloned.about.figureImage = await maybeUploadDataUrl(cloned.about.figureImage, 'about-figure');

  for (let i = 0; i < cloned.worksSection.items.length; i++) {
    const work = cloned.worksSection.items[i];
    work.image = await maybeUploadDataUrl(work.image, `work-${work.id || i}`);
  }

  for (let i = 0; i < cloned.resume.education.length; i++) {
    const edu = cloned.resume.education[i];
    if (edu.logoUrl) {
      edu.logoUrl = await maybeUploadDataUrl(edu.logoUrl, `edu-logo-${edu.id || i}`);
    }
  }

  for (let i = 0; i < cloned.resume.experience.length; i++) {
    const exp = cloned.resume.experience[i];
    if (exp.logoUrl) {
      exp.logoUrl = await maybeUploadDataUrl(exp.logoUrl, `exp-logo-${exp.id || i}`);
    }
  }

  for (let i = 0; i < cloned.endorsementsSection.items.length; i++) {
    const person = cloned.endorsementsSection.items[i];
    person.photoUrl = await maybeUploadDataUrl(person.photoUrl, `colleague-${person.id || i}`);
  }

  return cloned;
}

export async function publishSiteContent(
  draftContent: SiteContent,
  config: AdminRepoConfig
): Promise<PublishResult> {
  try {
    const timestamped: SiteContent = {
      ...draftContent,
      updatedAt: new Date().toISOString(),
    };

    const withCleanAssetPaths = await uploadInlineImagesInContent(timestamped, config);
    const jsonString = JSON.stringify(withCleanAssetPaths, null, 2) + '\n';
    const base64Json = encodeUtf8Base64(jsonString);

    const committed = await putRepositoryFile(
      'public/data/site-content.json',
      base64Json,
      'Update website content and SEO configuration',
      config
    );

    if (!committed) {
      return {
        ok: false,
        message: 'Could not publish changes to repository. Check your token permissions and branch name.',
      };
    }

    saveCachedPublishedContent(withCleanAssetPaths);
    return {
      ok: true,
      message: 'Published! Site content and SEO tags will finish rebuilding in ~45 seconds.',
      updatedContent: withCleanAssetPaths,
    };
  } catch {
    return {
      ok: false,
      message: 'An unexpected error occurred while publishing updates.',
    };
  }
}

export interface GitHubCommitSummary {
  sha: string;
  shortSha: string;
  message: string;
  author: string;
  date: string;
}

export interface GitHubSyncPreview {
  ok: boolean;
  message?: string;
  commit?: GitHubCommitSummary;
  truncated?: boolean;
  totalRemoteFiles?: number;
  added?: string[];
  modified?: string[];
  deletedFromRemote?: string[];
  inSync?: boolean;
}

export interface GitHubSyncApplyResult {
  ok: boolean;
  message: string;
  commit?: GitHubCommitSummary;
  appliedAdded?: string[];
  appliedModified?: string[];
  appliedDeleted?: string[];
  requiresReload?: boolean;
  updatedContent?: SiteContent | null;
}

export async function checkWorkspaceSyncAvailable(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const res = await fetch('/api/github-sync/status', {cache: 'no-store'});
    if (!res.ok) return false;
    const data = (await res.json()) as {available?: boolean};
    return Boolean(data.available);
  } catch {
    return false;
  }
}

export async function previewGitHubWorkspaceSync(
  config: AdminRepoConfig
): Promise<GitHubSyncPreview> {
  try {
    const res = await fetch('/api/github-sync/preview', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.token}`,
      },
      body: JSON.stringify({
        owner: config.owner,
        repo: config.repo,
        branch: config.branch,
      }),
    });
    const data = (await res.json()) as GitHubSyncPreview;
    return data;
  } catch {
    return {
      ok: false,
      message: 'Workspace sync endpoint is unavailable in this environment.',
    };
  }
}

export async function applyGitHubWorkspaceSync(
  config: AdminRepoConfig,
  deleteRemoved = false
): Promise<GitHubSyncApplyResult> {
  try {
    const res = await fetch('/api/github-sync/apply', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.token}`,
      },
      body: JSON.stringify({
        owner: config.owner,
        repo: config.repo,
        branch: config.branch,
        deleteRemoved,
      }),
    });
    const data = (await res.json()) as GitHubSyncApplyResult;
    if (data.ok && data.updatedContent) {
      clearCachedAssetPreviews();
      saveCachedPublishedContent(data.updatedContent);
    }
    return data;
  } catch {
    return {
      ok: false,
      message: 'Failed to sync repository files to AI Studio workspace.',
    };
  }
}

export async function pullContentJsonFromGitHub(
  config: AdminRepoConfig
): Promise<{ok: boolean; message: string; content?: SiteContent}> {
  const base = getApiBase();
  try {
    const res = await fetch(
      `${base}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(
        config.repo
      )}/contents/public/data/site-content.json?ref=${encodeURIComponent(config.branch)}`,
      {
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${config.token}`,
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (!res.ok) {
      return {
        ok: false,
        message: 'Could not load site-content.json from repository.',
      };
    }

    const fileJson = (await res.json()) as {content?: string};
    if (!fileJson.content) {
      return {ok: false, message: 'Repository file content was empty.'};
    }

    const parsed = JSON.parse(decodeUtf8Base64(fileJson.content)) as SiteContent;
    if (!parsed || !parsed.seo || !parsed.hero || !parsed.about) {
      return {ok: false, message: 'Repository JSON does not match expected schema.'};
    }

    // Also pull any uploaded images referenced by relative assets/uploads paths
    const uploadPaths = new Set<string>();
    const collectIfUpload = (val: string | undefined) => {
      if (val && val.startsWith('assets/uploads/')) {
        uploadPaths.add(val);
      }
    };
    collectIfUpload(parsed.hero.portraitImage);
    collectIfUpload(parsed.about.figureImage);
    parsed.worksSection.items.forEach((w) => collectIfUpload(w.image));
    parsed.resume.education.forEach((e) => collectIfUpload(e.logoUrl));
    parsed.resume.experience.forEach((e) => collectIfUpload(e.logoUrl));
    parsed.endorsementsSection.items.forEach((p) => collectIfUpload(p.photoUrl));

    for (const relPath of uploadPaths) {
      const repoPath = `public/${relPath}`;
      const imgRes = await fetch(
        `${base}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(
          config.repo
        )}/contents/${repoPath}?ref=${encodeURIComponent(config.branch)}`,
        {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${config.token}`,
            Accept: 'application/vnd.github+json',
          },
        }
      );
      if (imgRes.ok) {
        const imgData = (await imgRes.json()) as {content?: string};
        if (imgData.content) {
          const ext = relPath.split('.').pop()?.toLowerCase() || 'png';
          const mime =
            ext === 'jpg' || ext === 'jpeg'
              ? 'image/jpeg'
              : ext === 'svg'
                ? 'image/svg+xml'
                : `image/${ext}`;
          cacheUploadedAssetPreview(
            relPath,
            `data:${mime};base64,${imgData.content.replace(/\s+/g, '')}`
          );
        }
      }
    }

    saveCachedPublishedContent(parsed);
    return {
      ok: true,
      message: 'Loaded latest content & uploaded assets from GitHub.',
      content: parsed,
    };
  } catch {
    return {
      ok: false,
      message: 'Failed while loading latest content from GitHub.',
    };
  }
}
