# Somesh Siddharth · Portfolio

BIM Architect and Coordinator, Greater Noida. This repository is the whole website: two layouts, one set of content.

| Page | What it is |
|---|---|
| `index.html` | Home page: intro (the building draws itself, LOD 100 to 500), the pinned "From model to building" story, selected work, every project by employer, numbers, latest writing and certificates, quick answers for recruiters, contact |
| `tabs.html` | Full portfolio in tabs: about, experience, education, projects, BIM notes, knowledge share, certificates, blog (`tabs.html#writing`, `#notes`, `#about`…) |
| `admin/` | The admin page: forms to add and edit everything |

Both pages read the same files in `content/`, so anything you add shows up in both. On the home page, the headline, intro sentence, rotating stamp, the "Now" bar and the recruiter answers are in the admin page under **Profile, about and contact**. Projects you mark as featured appear under Selected work; a project with an image shows the image (grey, turning to colour on hover) instead of the drawing. Certificates and posts dated in the last 30 days get a New tag by themselves.

## Add or change content

### With the admin page (recommended)

1. Open `https://YOUR-SITE/admin/`.
2. Choose **Sign In Using Access Token** and paste a GitHub token (see below). You only do this once per browser.
3. Pick a section on the left, edit or press **Add**, then **Save**.
4. Each save is a commit to this repository. The live site updates about a minute later.

What you can edit:

| Section | File | Notes |
|---|---|---|
| Projects | `content/projects.json` | Tick **Featured** to show a project in Selected work. Upload an image to replace the line drawing, or pick a drawing style. Numbers and counts update by themselves. |
| Certificates and awards | `content/certificates.json` | Upload the certificate or badge image. Leave **Sort date** empty and it is worked out from the date. Use type **Exam attempted** for an attempt (it is not counted as a certificate). |
| Blog | `content/posts.json` | Leave an empty line between paragraphs. First post in the list shows first. |
| BIM notes | `content/notes.json` | Title, intro line and points. |
| Knowledge share | `content/knowledge.json` | Title, description and formats. |
| Experience | `content/experience.json` | Newest role first; set **Current** on the role you are in. |
| Education | `content/education.json` | Degrees, details and the numbers row. |
| Profile, about and contact | `content/site.json` | Name, availability pill, hero lines, about text, numbers, capabilities, process, phone, email, links, footer. In the about numbers, type `{projects}` or `{software}` to count them automatically. |

Images you upload go to `images/uploads/`.

### One-click sign-in (optional, about 10 minutes, free)

To use **Sign In with GitHub** instead of pasting a token, run the free Sveltia sign-in helper on Cloudflare:

1. Create a free Cloudflare account and deploy [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) with its **Deploy to Cloudflare Workers** button. Copy the worker address (`https://sveltia-cms-auth.<name>.workers.dev`).
2. On GitHub, create an OAuth app at **Settings → Developer settings → OAuth Apps → New OAuth App**. Callback URL: the worker address followed by `/callback`. Generate a client secret.
3. In the worker's **Settings → Variables**, add `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (encrypted) and `ALLOWED_DOMAINS` (your site's hostname, for example `someshprogarc.github.io`).
4. In `admin/config.yml`, uncomment `base_url` and paste the worker address.

### Make the GitHub token (once)

1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Repository access: **Only select repositories** → `Portfolio`.
3. Permissions: **Contents: Read and write**.
4. Copy the token and paste it on the admin page. Keep it private; it is stored only in your browser.

### Without the admin page

Edit the JSON files in `content/` directly on GitHub (pencil icon) and commit. Keep the commas and quotes valid.

## Go live on GitHub Pages

1. In this repository: **Settings** → **Pages** → **Build and deployment** → Source: **GitHub Actions**.
2. Every push (and every save from the admin page) runs **Publish site** (`.github/workflows/deploy.yml`). It compresses images, pre-renders both pages so they load fast and Google can read them, writes a share page per blog post, refreshes the sitemap and publishes. Progress is under the **Actions** tab; a run takes about two minutes.
3. The site is at `https://someshprogarc.github.io/Portfolio/`.

If a build step fails, the site still publishes without that step. With Source set to **Deploy from a branch** instead, the site also works, just without those extras.

### Use your own domain

1. Buy the domain (for example `someshsiddharth.com`).
2. **First** add it in **Settings** → **Pages** → **Custom domain**, then save.
3. At your domain registrar, add these DNS records:
   - Four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - One `CNAME` record for `www` pointing to `someshprogarc.github.io`
4. When the check passes, tick **Enforce HTTPS** (it can take up to an hour to appear).
5. In the admin page, set **Profile → Website address** to the new address (for example `https://someshsiddharth.com/`). Links, the sitemap and share previews use it.
6. In `admin/config.yml`, change `site_url` and `display_url` to the new address.

## Preview on your computer

The pages load their content with `fetch`, so open them through a small local server, not by double-clicking:

```
python -m http.server 8000
```

then open `http://localhost:8000`.

## What visitors can do

- **Links for everything:** `index.html#project/<name>`, `tabs.html#writing/<post>`, `tabs.html#notes/<note>`. The Back button closes panels and returns to the list.
- **Search:** press `Ctrl K` (or `⌘K`, or `/`), or use the search button, to find any project, post, note, certificate or role.
- **Dark mode:** follows the device setting; the moon/sun button switches it and remembers the choice.
- **Project panel:** arrow keys or swipe for previous and next, Escape to close.
- **Blog:** read time, date, previous and next post, Share on LinkedIn and Copy link.
- **Intro:** plays once per visit; a click or Escape skips it. It never plays for a link to a project, or for anyone who has reduced motion turned on.
- **Home page:** hover a project in the index to see its drawing float beside the pointer; switch the index between Text and Grid.

## How it is built

- `assets/dc-lite.js`: a small renderer for the design's components (no framework, no build step).
- `assets/components.js`: the sections exported from the Claude Design canvas. Design changes are made there and exported again; content changes never need this file.
- `assets/site-data.js`: loads `content/*.json`, fills in numbering, counts and years, and starts the page.
- `assets/fresh.js`, `assets/fresh.css` and `assets/drawings.js`: the home page, its motion and the drawings (project diagrams and the hospital block, generated from the Claude Design canvas).
- `assets/site.css`: base styles and all motion (scroll reveals, hover, load sequence). Motion is off for anyone who has reduced motion turned on.
- `assets/extras.js` and `assets/ui.css`: header, search, dark mode, phone layout, loading screen.
- `assets/fonts/`: Geist and Geist Mono, served from the site itself (SIL Open Font License).
- `tools/build_site.py`: the publish step run by GitHub Actions.
