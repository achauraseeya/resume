import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {execFileSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function optimizeBuiltUploadImages(distDir: string): void {
  const uploadsDir = path.resolve(distDir, 'assets/uploads');
  if (!fs.existsSync(uploadsDir)) return;

  for (const entry of fs.readdirSync(uploadsDir)) {
    const filePath = path.join(uploadsDir, entry);
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size < 140 * 1024) continue;

    const ext = path.extname(entry).toLowerCase();
    const tmpPath = `${filePath}.opt${ext}`;
    try {
      if (ext === '.jpg' || ext === '.jpeg') {
        execFileSync(
          'convert',
          [filePath, '-auto-orient', '-strip', '-resize', '1400x1400>', '-interlace', 'Plane', '-quality', '82', tmpPath],
          {stdio: 'ignore'}
        );
      } else if (ext === '.png') {
        execFileSync(
          'convert',
          [filePath, '-auto-orient', '-strip', '-resize', '640x640>', '-define', 'png:compression-level=9', tmpPath],
          {stdio: 'ignore'}
        );
      } else {
        continue;
      }

      if (fs.existsSync(tmpPath)) {
        const optSize = fs.statSync(tmpPath).size;
        if (optSize > 0 && optSize < stat.size) {
          fs.renameSync(tmpPath, filePath);
        } else {
          fs.unlinkSync(tmpPath);
        }
      }
    } catch {
      if (fs.existsSync(tmpPath)) {
        try {
          fs.unlinkSync(tmpPath);
        } catch {
          // Ignore cleanup error
        }
      }
    }
  }
}

function injectSeoFromSiteContent(): Plugin {
  return {
    name: 'inject-seo-from-site-content',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const contentPath = path.resolve(import.meta.dirname, 'public/data/site-content.json');
        if (!fs.existsSync(contentPath)) return html;

        try {
          const raw = fs.readFileSync(contentPath, 'utf-8');
          const data = JSON.parse(raw);
          const seo = data.seo || {};
          const brand = data.brand || {};
          const contact = data.contact || {};
          const hero = data.hero || {};
          const resume = data.resume || {};

          const title = escapeHtmlAttr(seo.title || brand.fullName || '');
          const description = escapeHtmlAttr(seo.description || '');
          const keywords = escapeHtmlAttr(seo.keywords || '');
          const author = escapeHtmlAttr(seo.author || brand.fullName || '');
          const siteUrl = escapeHtmlAttr(seo.siteUrl || '');
          const ogImage = escapeHtmlAttr(seo.ogImage || '');
          const cleanSiteUrl = String(seo.siteUrl || '').replace(/\/+$/, '');
          const knowsAbout = Array.isArray(resume.focusAreas)
            ? resume.focusAreas
                .map((f: {title?: string}) => f.title)
                .filter(Boolean)
            : [];

          const jsonLd = JSON.stringify(
            {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'ProfilePage',
                  '@id': `${cleanSiteUrl}/#profilepage`,
                  url: seo.siteUrl,
                  name: seo.title || brand.fullName || author,
                  dateModified: data.updatedAt || undefined,
                  mainEntity: {
                    '@id': `${cleanSiteUrl}/#person`,
                  },
                },
                {
                  '@type': 'Person',
                  '@id': `${cleanSiteUrl}/#person`,
                  name: brand.fullName || author,
                  alternateName: hero.displayName || undefined,
                  description: seo.description,
                  url: seo.siteUrl,
                  mainEntityOfPage: seo.siteUrl,
                  image: seo.ogImage,
                  jobTitle: seo.jobTitle,
                  worksFor: {
                    '@type': 'GovernmentOrganization',
                    name: seo.worksFor,
                  },
                  alumniOf: (seo.alumni || []).map((name: string) => ({
                    '@type': 'CollegeOrUniversity',
                    name,
                  })),
                  knowsAbout: knowsAbout.length > 0 ? knowsAbout : undefined,
                  address: contact.address
                    ? {
                        '@type': 'PostalAddress',
                        addressLocality: contact.address,
                        addressCountry: 'NP',
                      }
                    : undefined,
                  email: contact.primaryEmail ? `mailto:${contact.primaryEmail}` : undefined,
                  sameAs: (contact.socials || []).map((s: {href: string}) => s.href),
                },
                {
                  '@type': 'WebSite',
                  '@id': `${cleanSiteUrl}/#website`,
                  url: seo.siteUrl,
                  name: brand.fullName || author,
                  description: seo.description,
                  inLanguage: 'en',
                  publisher: {
                    '@id': `${cleanSiteUrl}/#person`,
                  },
                },
              ],
            },
            null,
            2
          );

          const heroPreloadTag =
            hero.portraitImage === 'preset:hero-cutout'
              ? '\n    <link rel="preload" as="image" href="./assets/abhishek_portrait_cutout.webp" fetchpriority="high" />'
              : '';

          return html
            .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
            .replace(
              /<meta\s+name="description"[\s\S]*?\/>/i,
              `<meta name="description" content="${description}" />`
            )
            .replace(
              /<meta\s+name="keywords"[\s\S]*?\/>/i,
              `<meta name="keywords" content="${keywords}" />`
            )
            .replace(
              /<meta\s+name="author"[\s\S]*?\/>/i,
              `<meta name="author" content="${author}" />`
            )
            .replace(
              /<link\s+rel="canonical"[\s\S]*?\/>/i,
              `<link rel="canonical" href="${siteUrl}" />`
            )
            .replace(
              /<meta\s+property="og:site_name"[\s\S]*?\/>/i,
              `<meta property="og:site_name" content="${escapeHtmlAttr(brand.fullName || author)}" />`
            )
            .replace(
              /<meta\s+property="og:title"[\s\S]*?\/>/i,
              `<meta property="og:title" content="${title}" />`
            )
            .replace(
              /<meta\s+property="og:description"[\s\S]*?\/>/i,
              `<meta property="og:description" content="${description}" />`
            )
            .replace(
              /<meta\s+property="og:url"[\s\S]*?\/>/i,
              `<meta property="og:url" content="${siteUrl}" />`
            )
            .replace(
              /<meta\s+property="og:image"[\s\S]*?\/>/i,
              `<meta property="og:image" content="${ogImage}" />`
            )
            .replace(
              /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
              `<meta name="twitter:title" content="${title}" />`
            )
            .replace(
              /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
              `<meta name="twitter:description" content="${description}" />`
            )
            .replace(
              /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
              `<meta name="twitter:image" content="${ogImage}" />`
            )
            .replace(
              /<!-- Performance Preconnects/,
              `${heroPreloadTag ? heroPreloadTag.trimStart() + '\n\n    ' : ''}<!-- Performance Preconnects`
            )
            .replace(
              /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
              `<script type="application/ld+json">\n${jsonLd}\n</script>`
            );
        } catch {
          return html;
        }
      },
    },
  };
}

export default defineConfig(({command}) => {
  const isProd = command === 'build';
  return {
    base: isProd ? 'https://achauraseeya.github.io/resume/' : './',
    plugins: [
      react(),
      tailwindcss(),
      injectSeoFromSiteContent(),
      {
        name: 'optimize-dist-uploads',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(import.meta.dirname, 'dist');
          optimizeBuiltUploadImages(distDir);
          const xmlSrc = path.resolve(import.meta.dirname, 'blogger-theme.xml');
          if (fs.existsSync(xmlSrc)) {
            fs.copyFileSync(xmlSrc, path.join(distDir, 'blogger-theme.xml'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          entryFileNames: 'assets/index.js',
          chunkFileNames: 'assets/[name].js',
          assetFileNames: (assetInfo) => {
            if (assetInfo.name && assetInfo.name.endsWith('.css')) {
              return 'assets/index.css';
            }
            return 'assets/[name][extname]';
          },
          manualChunks: (id: string) => {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'vendor';
            }
            if (
              id.includes('node_modules/motion') ||
              id.includes('node_modules/framer-motion')
            ) {
              return 'motion';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
