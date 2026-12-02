import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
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

        const title = escapeHtmlAttr(seo.title || brand.fullName || '');
        const description = escapeHtmlAttr(seo.description || '');
        const keywords = escapeHtmlAttr(seo.keywords || '');
        const author = escapeHtmlAttr(seo.author || brand.fullName || '');
        const siteUrl = escapeHtmlAttr(seo.siteUrl || '');
        const ogImage = escapeHtmlAttr(seo.ogImage || '');
        const cleanSiteUrl = String(seo.siteUrl || '').replace(/\/+$/, '');

        const jsonLd = JSON.stringify(
          {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Person',
                '@id': `${cleanSiteUrl}/#person`,
                name: brand.fullName || author,
                url: seo.siteUrl,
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
                email: contact.primaryEmail ? `mailto:${contact.primaryEmail}` : undefined,
                sameAs: (contact.socials || []).map((s: {href: string}) => s.href),
              },
              {
                '@type': 'WebSite',
                '@id': `${cleanSiteUrl}/#website`,
                url: seo.siteUrl,
                name: brand.fullName || author,
                description: seo.description,
                publisher: {
                  '@id': `${cleanSiteUrl}/#person`,
                },
              },
            ],
          },
          null,
          2
        );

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

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      injectSeoFromSiteContent(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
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
