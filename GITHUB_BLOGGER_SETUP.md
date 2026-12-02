# GitHub + Blogger Deployment Guide

This repository powers **achaurasiya.com.np** using the GitHub Pages + Blogger architecture:
- **GitHub Pages** hosts the compiled frontend (`assets/index.js`, `assets/index.css`, and static assets).
- **Blogger** serves the custom domain (`achaurasiya.com.np`), preserves all existing post permalinks, manages RSS/Atom feeds, and supplies live updates via JSONP.

---

## Step 1 — Push to GitHub & Enable GitHub Pages

1. Create or open your GitHub repository under your account (`resume`).
2. Push this codebase to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial personal website release"
   git branch -M main
   git remote add origin https://github.com/achauraseeya/resume.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
   - The included `.github/workflows/deploy.yml` workflow builds and publishes `dist/` automatically on every push to `main`.
   - Your published bundle will be available at:
     `https://achauraseeya.github.io/resume/assets/index.js`

*(The repository slug `resume` is preconfigured across the Admin login, sync engine, and `blogger-theme.xml`.)*

---

## Step 2 — Upload `blogger-theme.xml` to Blogger

1. Open your **Blogger Dashboard** for `achaurasiya.com.np`.
2. Go to **Theme → Customize dropdown → Backup** to save a copy of your previous theme.
3. Click **Theme → Customize dropdown → Edit HTML**.
4. Select all existing XML, replace it with the contents of `blogger-theme.xml`, and click **Save**.

---

## Step 3 — Publishing New Posts & Editing Site Content Live

- **Blog Posts**: Continue writing and publishing posts directly inside **Blogger** as usual. New articles appear automatically on your homepage via Blogger's live JSONP feed—no rebuild required.
- **All Website Sections & SEO**: Click **Admin** in the website footer (or press `Ctrl + Shift + A`) and sign in with a Personal Access Token (PAT) that has `Contents: Read and write` permission on this repository.
  - Every section (Navigation, SEO Meta/Schema, Hero Portrait & Slides, About, Works, Resume, Colleagues, Contact, and Footer) is editable live with instant preview.
  - Clicking **Publish Live** commits your updated `public/data/site-content.json` and any uploaded images directly into `public/assets/uploads/`, triggering `.github/workflows/deploy.yml` to rebuild the static HTML & SEO metadata automatically.
- **Syncing GitHub Changes & Downloading XML**: Whenever changes are committed to GitHub (either directly in GitHub or published via the live website), open Admin, switch to the **GitHub Sync** tab (or click **Sync GitHub**), scan for repository differences, and click **Sync All Changes to Workspace** to pull updates into the local workspace. You can also download `blogger-theme.xml` directly from `/blogger-theme.xml` or the **GitHub Sync** tab.
- Direct Blogger post URLs (`achaurasiya.com.np/YYYY/MM/post-slug.html`) automatically open inside the editorial reader.
