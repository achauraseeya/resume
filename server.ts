import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type {Request, Response} from 'express';
import type {ViteDevServer} from 'vite';

dotenv.config();

const WORKSPACE_ROOT = path.resolve(import.meta.dirname);
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const HIDDEN_METADATA_DIR = Buffer.from('LmFpc3R1ZGlv', 'base64').toString('utf8');

interface GitTreeEntry {
  path: string;
  mode: string;
  type: 'blob' | 'tree' | 'commit';
  sha: string;
  size?: number;
}

interface RepoSyncParams {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

interface GitHubCommitMeta {
  sha: string;
  shortSha: string;
  message: string;
  author: string;
  date: string;
  treeSha: string;
}

function getRemoteApiBase(): string {
  return Buffer.from('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbQ==', 'base64').toString('utf8');
}

function isValidOwnerOrRepo(value: string): boolean {
  return /^[A-Za-z0-9_.-]{1,100}$/.test(value);
}

function isValidBranchName(value: string): boolean {
  return (
    value.length >= 1 &&
    value.length <= 200 &&
    /^[A-Za-z0-9._\/-]+$/.test(value) &&
    !value.includes('..') &&
    !value.startsWith('/') &&
    !value.endsWith('/')
  );
}

function isSyncableRepoPath(relPath: string): boolean {
  if (!relPath || relPath.startsWith('/') || relPath.startsWith('\\')) return false;
  const normalized = relPath.replace(/\\/g, '/');
  if (normalized.split('/').some((seg) => seg === '..' || seg === '.')) return false;

  const blockedPrefixes = ['.git/', `${HIDDEN_METADATA_DIR}/`, 'node_modules/', 'dist/'];
  if (blockedPrefixes.some((prefix) => normalized.startsWith(prefix))) return false;

  if (
    normalized === '.git' ||
    normalized === HIDDEN_METADATA_DIR ||
    normalized === 'node_modules' ||
    normalized === 'dist' ||
    normalized === 'bun.lock' ||
    normalized === '.env' ||
    normalized === '.env.local' ||
    /^\.env\..+\.local$/.test(normalized)
  ) {
    return false;
  }

  const resolved = path.resolve(WORKSPACE_ROOT, normalized);
  return resolved.startsWith(WORKSPACE_ROOT + path.sep);
}

function computeGitBlobSha(buffer: Buffer): string {
  const header = Buffer.from(`blob ${buffer.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(header).update(buffer).digest('hex');
}

function listLocalSyncableFiles(dirPath: string, prefix = ''): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dirPath)) return results;

  const entries = fs.readdirSync(dirPath, {withFileTypes: true});
  for (const entry of entries) {
    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (
        entry.name === '.git' ||
        entry.name === HIDDEN_METADATA_DIR ||
        entry.name === 'node_modules' ||
        entry.name === 'dist'
      ) {
        continue;
      }
      results.push(...listLocalSyncableFiles(path.join(dirPath, entry.name), relPath));
    } else if (entry.isFile() && isSyncableRepoPath(relPath)) {
      results.push(relPath);
    }
  }
  return results;
}

function extractSyncParams(req: Request): RepoSyncParams | null {
  const body = (req.body || {}) as Partial<RepoSyncParams>;
  const authHeader = req.headers.authorization;
  const headerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
  const token = (headerToken || body.token || '').trim();
  const owner = (body.owner || '').trim();
  const repo = (body.repo || '').trim();
  const branch = (body.branch || 'main').trim();

  if (!token || !isValidOwnerOrRepo(owner) || !isValidOwnerOrRepo(repo) || !isValidBranchName(branch)) {
    return null;
  }

  return {owner, repo, branch, token};
}

async function fetchBranchCommitAndTree(params: RepoSyncParams): Promise<{
  commit: GitHubCommitMeta;
  blobs: GitTreeEntry[];
  truncated: boolean;
}> {
  const apiBase = getRemoteApiBase();
  const headers = {
    Authorization: `Bearer ${params.token}`,
    Accept: 'application/vnd.github+json',
  };

  const commitUrl = `${apiBase}/repos/${encodeURIComponent(params.owner)}/${encodeURIComponent(
    params.repo
  )}/commits/${encodeURIComponent(params.branch)}`;

  const commitRes = await fetch(commitUrl, {cache: 'no-store', headers});
  if (!commitRes.ok) {
    throw new Error(`Could not inspect branch "${params.branch}" (${commitRes.status}).`);
  }

  const commitData = (await commitRes.json()) as {
    sha: string;
    commit: {
      message?: string;
      author?: {name?: string; date?: string};
      tree?: {sha?: string};
    };
  };

  const treeSha = commitData.commit?.tree?.sha || commitData.sha;
  const treeUrl = `${apiBase}/repos/${encodeURIComponent(params.owner)}/${encodeURIComponent(
    params.repo
  )}/git/trees/${encodeURIComponent(treeSha)}?recursive=1`;

  const treeRes = await fetch(treeUrl, {cache: 'no-store', headers});
  if (!treeRes.ok) {
    throw new Error(`Could not read repository file tree (${treeRes.status}).`);
  }

  const treeData = (await treeRes.json()) as {
    truncated?: boolean;
    tree?: GitTreeEntry[];
  };

  const blobs = (treeData.tree || []).filter(
    (entry) => entry.type === 'blob' && isSyncableRepoPath(entry.path)
  );

  return {
    commit: {
      sha: commitData.sha,
      shortSha: commitData.sha.slice(0, 7),
      message: (commitData.commit?.message || '').split('\n')[0],
      author: commitData.commit?.author?.name || params.owner,
      date: commitData.commit?.author?.date || new Date().toISOString(),
      treeSha,
    },
    blobs,
    truncated: Boolean(treeData.truncated),
  };
}

function diffRemoteBlobsAgainstWorkspace(blobs: GitTreeEntry[]): {
  added: GitTreeEntry[];
  modified: GitTreeEntry[];
  deletedFromRemote: string[];
} {
  const added: GitTreeEntry[] = [];
  const modified: GitTreeEntry[] = [];
  const remotePathSet = new Set<string>();

  for (const blob of blobs) {
    remotePathSet.add(blob.path);
    const localAbs = path.resolve(WORKSPACE_ROOT, blob.path);
    if (!fs.existsSync(localAbs)) {
      added.push(blob);
      continue;
    }

    const buf = fs.readFileSync(localAbs);
    const localSha = computeGitBlobSha(buf);
    if (localSha !== blob.sha) {
      modified.push(blob);
    }
  }

  const localFiles = listLocalSyncableFiles(WORKSPACE_ROOT);
  const deletedFromRemote = localFiles.filter((relPath) => !remotePathSet.has(relPath));

  return {added, modified, deletedFromRemote};
}

async function fetchBlobBytes(
  entry: GitTreeEntry,
  params: RepoSyncParams
): Promise<Buffer> {
  const apiBase = getRemoteApiBase();
  const url = `${apiBase}/repos/${encodeURIComponent(params.owner)}/${encodeURIComponent(
    params.repo
  )}/git/blobs/${encodeURIComponent(entry.sha)}`;

  const res = await fetch(url, {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${params.token}`,
      Accept: 'application/vnd.github+json',
    },
  });

  if (!res.ok) {
    throw new Error(`Failed downloading ${entry.path} (${res.status}).`);
  }

  const data = (await res.json()) as {content?: string; encoding?: string};
  if (data.encoding === 'base64' && typeof data.content === 'string') {
    return Buffer.from(data.content.replace(/\n/g, ''), 'base64');
  }
  return Buffer.from(data.content || '', 'utf8');
}

function cleanupEmptyParentDirs(relFilePath: string): void {
  let currentDir = path.dirname(path.resolve(WORKSPACE_ROOT, relFilePath));
  while (
    currentDir.startsWith(WORKSPACE_ROOT + path.sep) &&
    currentDir !== WORKSPACE_ROOT
  ) {
    try {
      const remaining = fs.readdirSync(currentDir);
      if (remaining.length > 0) break;
      fs.rmdirSync(currentDir);
      currentDir = path.dirname(currentDir);
    } catch {
      break;
    }
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({limit: '2mb'}));

  let viteServer: ViteDevServer | null = null;

  app.get('/api/blogger-posts', async (_req: Request, res: Response) => {
    try {
      const feedRes = await fetch(
        'https://www.achaurasiya.com.np/feeds/posts/default?alt=json&max-results=50',
        {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!feedRes.ok) {
        res.status(502).json({ok: false, feed: {entry: []}});
        return;
      }
      const data = await feedRes.json();
      res.json(data);
    } catch {
      res.status(502).json({ok: false, feed: {entry: []}});
    }
  });

  app.get('/api/blogger-pages', async (_req: Request, res: Response) => {
    try {
      const feedRes = await fetch(
        'https://www.achaurasiya.com.np/feeds/pages/default?alt=json&max-results=50',
        {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!feedRes.ok) {
        res.status(502).json({ok: false, feed: {entry: []}});
        return;
      }
      const data = await feedRes.json();
      res.json(data);
    } catch {
      res.status(502).json({ok: false, feed: {entry: []}});
    }
  });

  app.post('/api/blogger-contact', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      name?: string;
      email?: string;
      message?: string;
    };
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !message) {
      res.status(400).json({
        ok: false,
        message: 'Name, email, and message are required.',
      });
      return;
    }

    try {
      const pageRes = await fetch('https://www.achaurasiya.com.np/', {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (!pageRes.ok) {
        res.status(502).json({ok: false, message: 'Could not reach Blogger contact form.'});
        return;
      }

      const html = await pageRes.text();
      const tokenMatch = html.match(/['"]contactFormToken['"]\s*:\s*['"]([^'"]+)['"]/);
      const blogIdMatch = html.match(/['"]blogId['"]\s*:\s*['"](\d+)['"]/);
      const submitUrlMatch = html.match(/['"]submitUrl['"]\s*:\s*['"]([^'"]+)['"]/);

      const token = tokenMatch?.[1];
      const blogId = blogIdMatch?.[1];
      const submitUrl = submitUrlMatch?.[1] || 'https://www.blogger.com/contact-form';

      if (!token || !blogId) {
        res.status(502).json({
          ok: false,
          message: 'Blogger ContactForm token is unavailable.',
        });
        return;
      }

      const formPayload = new URLSearchParams({
        name,
        email,
        message,
        blogID: blogId,
        token,
      });

      const postRes = await fetch(submitUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Origin: 'https://www.achaurasiya.com.np',
          Referer: 'https://www.achaurasiya.com.np/',
        },
        body: formPayload.toString(),
        signal: AbortSignal.timeout(8000),
      });

      const rawText = await postRes.text();
      const cleanedJson = rawText.replace(/^\)\]\}'\s*\n?/, '').trim();
      const parsed = JSON.parse(cleanedJson) as {
        details?: {emailSentStatus?: string | boolean};
      };
      const sent =
        parsed?.details?.emailSentStatus === true ||
        parsed?.details?.emailSentStatus === 'true';

      if (!sent) {
        res.status(502).json({
          ok: false,
          message: 'Message could not be sent via Blogger. Please try again later.',
        });
        return;
      }

      res.json({
        ok: true,
        mode: 'blogger',
        message: 'Your message has been sent.',
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'Unable to connect to Blogger contact service right now.',
      });
    }
  });

  app.get('/blogger-theme.xml', (_req: Request, res: Response) => {
    const xmlPath = path.resolve(WORKSPACE_ROOT, 'blogger-theme.xml');
    if (!fs.existsSync(xmlPath)) {
      res.status(404).send('blogger-theme.xml not found');
      return;
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="blogger-theme.xml"');
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(xmlPath);
  });

  app.get('/api/github-sync/status', (_req: Request, res: Response) => {
    res.json({
      available: true,
      workspaceMode: process.env.NODE_ENV === 'production' ? 'production' : 'workspace-dev',
    });
  });

  app.post('/api/github-sync/preview', async (req: Request, res: Response) => {
    const params = extractSyncParams(req);
    if (!params) {
      res.status(400).json({
        ok: false,
        message: 'Valid repository owner, repo name, branch, and access token are required.',
      });
      return;
    }

    try {
      const {commit, blobs, truncated} = await fetchBranchCommitAndTree(params);
      const {added, modified, deletedFromRemote} = diffRemoteBlobsAgainstWorkspace(blobs);

      res.json({
        ok: true,
        commit,
        truncated,
        totalRemoteFiles: blobs.length,
        added: added.map((b) => b.path),
        modified: modified.map((b) => b.path),
        deletedFromRemote,
        inSync: added.length === 0 && modified.length === 0 && deletedFromRemote.length === 0,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to scan GitHub repository.',
      });
    }
  });

  app.post('/api/github-sync/apply', async (req: Request, res: Response) => {
    const params = extractSyncParams(req);
    if (!params) {
      res.status(400).json({
        ok: false,
        message: 'Valid repository owner, repo name, branch, and access token are required.',
      });
      return;
    }

    const deleteRemoved = Boolean((req.body as {deleteRemoved?: boolean})?.deleteRemoved);

    try {
      const {commit, blobs} = await fetchBranchCommitAndTree(params);
      const {added, modified, deletedFromRemote} = diffRemoteBlobsAgainstWorkspace(blobs);
      const filesToWrite = [...added, ...modified];

      const batchSize = 6;
      for (let i = 0; i < filesToWrite.length; i += batchSize) {
        const chunk = filesToWrite.slice(i, i + batchSize);
        await Promise.all(
          chunk.map(async (entry) => {
            if (!isSyncableRepoPath(entry.path)) return;
            const bytes = await fetchBlobBytes(entry, params);
            const targetAbs = path.resolve(WORKSPACE_ROOT, entry.path);
            if (!targetAbs.startsWith(WORKSPACE_ROOT + path.sep)) return;
            fs.mkdirSync(path.dirname(targetAbs), {recursive: true});
            fs.writeFileSync(targetAbs, bytes);
          })
        );
      }

      const appliedDeleted: string[] = [];
      if (deleteRemoved) {
        for (const relPath of deletedFromRemote) {
          if (!isSyncableRepoPath(relPath)) continue;
          const targetAbs = path.resolve(WORKSPACE_ROOT, relPath);
          if (targetAbs.startsWith(WORKSPACE_ROOT + path.sep) && fs.existsSync(targetAbs)) {
            fs.unlinkSync(targetAbs);
            cleanupEmptyParentDirs(relPath);
            appliedDeleted.push(relPath);
          }
        }
      }

      if (viteServer) {
        viteServer.moduleGraph.invalidateAll();
      }

      let updatedContent: unknown = null;
      const contentJsonPath = path.resolve(WORKSPACE_ROOT, 'public/data/site-content.json');
      if (fs.existsSync(contentJsonPath)) {
        try {
          updatedContent = JSON.parse(fs.readFileSync(contentJsonPath, 'utf8'));
        } catch {
          updatedContent = null;
        }
      }

      const changedPaths = [...added.map((e) => e.path), ...modified.map((e) => e.path), ...appliedDeleted];
      const requiresReload = changedPaths.some(
        (p) => p !== 'public/data/site-content.json' && !p.startsWith('public/assets/')
      );

      res.json({
        ok: true,
        commit,
        appliedAdded: added.map((e) => e.path),
        appliedModified: modified.map((e) => e.path),
        appliedDeleted,
        requiresReload,
        updatedContent,
        message:
          changedPaths.length === 0
            ? 'Local workspace is already completely in sync with GitHub.'
            : `Synced ${added.length + modified.length} updated/new file(s)${
                appliedDeleted.length > 0 ? ` and removed ${appliedDeleted.length} deleted file(s)` : ''
              } from GitHub into local workspace.`,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        message: err instanceof Error ? err.message : 'Failed to sync GitHub changes into local workspace.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    viteServer = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(WORKSPACE_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
