# GitHub + Blogger Deployment Guide

This repository powers **www.achaurasiya.com.np** using the GitHub Pages + Blogger architecture:
- **GitHub Pages** hosts the compiled frontend (`assets/index.js`, `assets/index.css`, and static assets).
- **Blogger** serves the custom domain (`www.achaurasiya.com.np`), preserves all existing post permalinks, manages RSS/Atom feeds, and supplies live updates via JSONP.

---

## Step 1 — Push to GitHub & Enable GitHub Pages

1. Create a new GitHub repository under your account (for example, `achaurasiya-website`).
2. Push this codebase to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial personal website release"
   git branch -M main
   git remote add origin https://github.com/achauraseeya/achaurasiya-website.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
   - The included `.github/workflows/deploy.yml` workflow builds and publishes `dist/` automatically on every push to `main`.
   - Your published bundle will be available at:
     `https://achauraseeya.github.io/achaurasiya-website/assets/index.js`

*(If you choose a different repository name, update the two `achaurasiya-website` URLs inside `blogger-theme.xml` to match your repository slug.)*

---

## Step 2 — Upload `blogger-theme.xml` to Blogger

1. Open your **Blogger Dashboard** for `www.achaurasiya.com.np`.
2. Go to **Theme → Customize dropdown → Backup** to save a copy of your previous theme.
3. Click **Theme → Customize dropdown → Edit HTML**.
4. Select all existing XML, replace it with the contents of `blogger-theme.xml`, and click **Save**.

---

## Step 3 — Publishing New Posts

- Continue writing and publishing posts directly inside **Blogger** as usual.
- New essays appear automatically on your homepage via Blogger's live JSONP feed—no GitHub rebuild required.
- Direct Blogger post URLs (`www.achaurasiya.com.np/YYYY/MM/post-slug.html`) automatically open inside the editorial reader.
