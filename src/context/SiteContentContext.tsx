import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import initialContentSnapshot from '../../public/data/site-content.json';
import {SiteContent} from '../types/siteContent';
import {
  AdminRepoConfig,
  applyGitHubWorkspaceSync,
  checkWorkspaceSyncAvailable,
  clearAdminSession,
  getCachedPublishedContent,
  getSavedAdminSession,
  GitHubSyncApplyResult,
  GitHubSyncPreview,
  loadLiveSiteContent,
  previewGitHubWorkspaceSync,
  publishSiteContent,
  PublishResult,
  pullContentJsonFromGitHub,
  saveAdminSession,
  saveCachedPublishedContent,
  verifyPatCredentials,
} from '../services/sitePublishing';

interface SiteContentContextValue {
  content: SiteContent;
  isAdmin: boolean;
  adminConfig: AdminRepoConfig | null;
  workspaceSyncAvailable: boolean;
  isPublishing: boolean;
  isSyncingFromGitHub: boolean;
  publishStatus: {type: 'idle' | 'success' | 'error'; message: string};
  loginWithPat: (password: string) => Promise<{ok: boolean; message: string}>;
  logoutAdmin: () => void;
  updateContentPreview: (next: SiteContent) => void;
  saveAndPublish: (next: SiteContent) => Promise<PublishResult>;
  scanGitHubChanges: () => Promise<GitHubSyncPreview>;
  syncAllFromGitHub: (deleteRemoved?: boolean) => Promise<GitHubSyncApplyResult>;
  clearPublishStatus: () => void;
}

const FALLBACK_CONTENT = initialContentSnapshot as SiteContent;

const SiteContentContext = createContext<SiteContentContextValue>({
  content: FALLBACK_CONTENT,
  isAdmin: false,
  adminConfig: null,
  workspaceSyncAvailable: false,
  isPublishing: false,
  isSyncingFromGitHub: false,
  publishStatus: {type: 'idle', message: ''},
  loginWithPat: async () => ({ok: false, message: ''}),
  logoutAdmin: () => undefined,
  updateContentPreview: () => undefined,
  saveAndPublish: async () => ({ok: false, message: ''}),
  scanGitHubChanges: async () => ({ok: false, message: ''}),
  syncAllFromGitHub: async () => ({ok: false, message: ''}),
  clearPublishStatus: () => undefined,
});

export const SiteContentProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [content, setContent] = useState<SiteContent>(() => {
    const cached = getCachedPublishedContent();
    if (
      cached &&
      Date.parse(cached.updatedAt || '') > Date.parse(FALLBACK_CONTENT.updatedAt || '')
    ) {
      return cached;
    }
    return FALLBACK_CONTENT;
  });

  const [adminConfig, setAdminConfig] = useState<AdminRepoConfig | null>(() =>
    getSavedAdminSession()
  );
  const [workspaceSyncAvailable, setWorkspaceSyncAvailable] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSyncingFromGitHub, setIsSyncingFromGitHub] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({type: 'idle', message: ''});

  useEffect(() => {
    let active = true;
    loadLiveSiteContent(FALLBACK_CONTENT).then((fresh) => {
      if (active) {
        setContent(fresh);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!adminConfig?.token) {
      setWorkspaceSyncAvailable(false);
      return;
    }
    let active = true;
    checkWorkspaceSyncAvailable().then((available) => {
      if (active) {
        setWorkspaceSyncAvailable(available);
      }
    });
    return () => {
      active = false;
    };
  }, [adminConfig]);

  const loginWithPat = useCallback(async (password: string) => {
    const check = await verifyPatCredentials(password);
    if (!check.ok || !check.config) {
      return {ok: false, message: check.message};
    }
    saveAdminSession(check.config);
    setAdminConfig(check.config);
    return {ok: true, message: check.message};
  }, []);

  const logoutAdmin = useCallback(() => {
    clearAdminSession();
    setAdminConfig(null);
    setWorkspaceSyncAvailable(false);
    setPublishStatus({type: 'idle', message: ''});
  }, []);

  const updateContentPreview = useCallback((next: SiteContent) => {
    const stamped: SiteContent = {...next, updatedAt: new Date().toISOString()};
    setContent(stamped);
    saveCachedPublishedContent(stamped);
  }, []);

  const saveAndPublish = useCallback(
    async (next: SiteContent): Promise<PublishResult> => {
      if (!adminConfig) {
        const msg = 'Admin authentication is required before publishing.';
        setPublishStatus({type: 'error', message: msg});
        return {ok: false, message: msg};
      }

      setIsPublishing(true);
      setPublishStatus({type: 'idle', message: ''});
      const result = await publishSiteContent(next, adminConfig);
      setIsPublishing(false);

      if (result.ok && result.updatedContent) {
        setContent(result.updatedContent);
        setPublishStatus({type: 'success', message: result.message});
      } else {
        setPublishStatus({type: 'error', message: result.message});
      }
      return result;
    },
    [adminConfig]
  );

  const scanGitHubChanges = useCallback(async (): Promise<GitHubSyncPreview> => {
    if (!adminConfig) {
      return {ok: false, message: 'Admin authentication is required before checking GitHub.'};
    }
    return previewGitHubWorkspaceSync(adminConfig);
  }, [adminConfig]);

  const syncAllFromGitHub = useCallback(
    async (deleteRemoved = false): Promise<GitHubSyncApplyResult> => {
      if (!adminConfig) {
        return {ok: false, message: 'Admin authentication is required before syncing from GitHub.'};
      }

      setIsSyncingFromGitHub(true);
      setPublishStatus({type: 'idle', message: ''});

      try {
        if (workspaceSyncAvailable) {
          const result = await applyGitHubWorkspaceSync(adminConfig, deleteRemoved);
          if (result.ok && result.updatedContent) {
            setContent(result.updatedContent);
            saveCachedPublishedContent(result.updatedContent);
          }
          setPublishStatus({
            type: result.ok ? 'success' : 'error',
            message: result.message,
          });
          return result;
        }

        const pullRes = await pullContentJsonFromGitHub(adminConfig);
        if (pullRes.ok && pullRes.content) {
          setContent(pullRes.content);
          setPublishStatus({type: 'success', message: pullRes.message});
          return {
            ok: true,
            message: pullRes.message,
            updatedContent: pullRes.content,
            appliedModified: ['public/data/site-content.json'],
          };
        }

        setPublishStatus({type: 'error', message: pullRes.message});
        return {ok: false, message: pullRes.message};
      } finally {
        setIsSyncingFromGitHub(false);
      }
    },
    [adminConfig, workspaceSyncAvailable]
  );

  const clearPublishStatus = useCallback(() => {
    setPublishStatus({type: 'idle', message: ''});
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        isAdmin: Boolean(adminConfig?.token),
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
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent(): SiteContentContextValue {
  return useContext(SiteContentContext);
}
