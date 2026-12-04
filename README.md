# Somesh Siddharth · Portfolio

BIM Architect and Coordinator, Greater Noida. This repository is the whole website: two layouts, one set of content.

| Page | What it is |
|---|---|
| `index.html` | One-page portfolio: about, selected work, all projects, experience, education, certificates, contact |
| `tabs.html` | Tabbed portfolio with the blog, BIM notes and knowledge share (`tabs.html#writing`, `#notes`, `#projects`…) |
| `admin/` | The admin page: forms to add and edit everything |

Both layouts read the same files in `content/`, so anything you add shows up in both.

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

### Make the GitHub token (once)

1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Repository access: **Only select repositories** → `Portfolio`.
3. Permissions: **Contents: Read and write**.
4. Copy the token and paste it on the admin page. Keep it private; it is stored only in your browser.

### Without the admin page

Edit the JSON files in `content/` directly on GitHub (pencil icon) and commit. Keep the commas and quotes valid.

## Go live on GitHub Pages

1. In this repository: **Settings** → **Pages** → **Build and deployment** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → **Save**.
2. After a minute the site is at `https://someshprogarc.github.io/Portfolio/`.

### Use your own domain

1. Buy the domain (for example `someshsiddharth.com`).
2. **First** add it in **Settings** → **Pages** → **Custom domain**, then save.
3. At your domain registrar, add these DNS records:
   - Four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - One `CNAME` record for `www` pointing to `someshprogarc.github.io`
4. When the check passes, tick **Enforce HTTPS** (it can take up to an hour to appear).
5. In `admin/config.yml`, change `site_url` and `display_url` to the new address.

## Preview on your computer

The pages load their content with `fetch`, so open them through a small local server, not by double-clicking:

```
python -m http.server 8000
```

then open `http://localhost:8000`.

## How it is built

- `assets/dc-lite.js`: a small renderer for the design's components (no framework, no build step).
- `assets/components.js`: the sections exported from the Claude Design canvas. Design changes are made there and exported again; content changes never need this file.
- `assets/site-data.js`: loads `content/*.json`, fills in numbering, counts and years, and starts the page.
- `assets/site.css`: base styles and all motion (scroll reveals, hover, load sequence). Motion is off for anyone who has reduced motion turned on.
