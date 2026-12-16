# hjaltedaniel.io

Personal website for Hjalte Daniel Retz Johansson. Solid JSX, Vite, CSS and Markdown. No CMS, tracking, forms or server API.

## Local development

Use Node 22 (`.node-version`):

```sh
npm ci
npm run images
npm run dev
```

Open http://127.0.0.1:5176/. Markdown changes reload the browser. Local development includes unpublished articles, clearly marked as drafts with noindex. After changing the original portrait or share-image copy, rerun `npm run images`.

```sh
npm run build
npm test
npm run preview
```

Vite compiles the browser entry and the Solid server renderer separately. The renderer in `output/ssr/` generates static HTML in `dist/`. The clock, optional childhood takeover and energy example use client-side Solid. All navigation and articles work without JavaScript. Run the build before the tests since they import the compiled renderer.

Before merging, install the test browsers once after `npm ci` and run the complete checks.

```sh
npx playwright install --only-shell chromium webkit
npm run check
```

GitHub Actions runs the same build, Node tests and browser checks for pull requests to `master`. To repeat only the browser checks against the latest build, use `npm run test:browser`. Playwright starts its own preview on port 4179 and saves failure traces under `output/playwright-results/`. The suite covers desktop Chromium, phone-sized WebKit and narrow WebKit with reduced motion.

The production build excludes drafts. Netlify supplies the actual 404 status using `404.html`. Vite's preview server isn't the reference for Netlify routing or headers.

## Editing and publishing

- `content/site.md`: identity, navigation, contact details, social links, UI and share-image copy.
- `content/pages/`: homepage, About, Writing and the Tinkerings introduction.
- `content/tinkerings/`: one Markdown file per project.
- `content/blog/`: articles and `_template.md`.
- `content/AGENTS.md`: editorial facts, privacy boundaries and publication instructions.

Start an article by copying the template. Use a unique lowercase hyphenated slug. Keep `published: false` and `date: ""` until the owner approves it. Set the actual publication date in `YYYY-MM-DD` format when publishing. `updated` records substantive editorial edits, not deployments. Every published article gets its own page, canonical URL, metadata, author schema and RSS item. Drafts never enter production HTML, sitemap, RSS or public links.

The `opening` line and `takeover` copy in `content/pages/home.md` introduce the optional childhood view. Escape or “Back to today” restores the regular homepage.

The `selected` list in `content/pages/home.md` sets the homepage order by article slug. Writing lists all published pieces by date. Optional article fields include `next` (related slug), `jump` (exact section heading) and `mark` (illustration key in `src/Marks.jsx`). The energy article places its interactive example at `<!-- energy-example -->` with its copy in front matter.

### Adding a tinkering

Copy `content/tinkerings/_template.md` to a lowercase hyphenated filename like `bike-map.md`. The filename becomes the permanent link `/tinkerings/#bike-map`. Files starting with an underscore stay out of the build. Set a short picker name, a question for the title and the story with a normal Markdown link. External web links open separately.

Lower `order` values come first. Unnumbered projects follow in filename order. Gallery and list views use the same files. Search matches the short name, question, story and demo label. The gallery switches to a denser layout at five projects. Each story works without JavaScript.

A new project gets a numbered notebook. To use your own artwork, put an image in `public/illustrations/` and add `illustration: /illustrations/bike-map.svg` to the front matter. The build rejects external image URLs and missing files. The illustration fits a 5:4 area. The four animated originals are in `src/ProjectArt.jsx`.

An interactive demo is optional. Add a `demo` block with a label and its copy, then register a dynamic import under the filename key in `src/Tinkerings.jsx`. The Solid component receives `copy` and a reactive `active` prop. Pause media when inactive. The demo stays mounted after its first visit.

The three initial drafts are available locally at:

- `/blog/start-with-the-workflow/`
- `/blog/human-owner/`
- `/blog/rollout-and-adoption/`

Read, fact-check and approve each before publishing. No customer/internal data or fabricated results. Career source PDFs remain private and must never be committed or linked for download. The owner explicitly approved public email/phone and Social Democratic affiliation.

## Images

`public/portrait.png` is the original approved photograph. `npm run images` creates 480/800/1086-pixel AVIF and WebP versions without upscaling, plus a 1200×630 sharing image. Generated images and `dist/` are ignored by Git. Keep the original source image in the repo. Font files are bundled locally through @fontsource/inter, @fontsource/dm-serif-display and @fontsource/pixelify-sans.

## Netlify and GitHub

Existing project: `hjaltedaniel`, ID `e6b34d7d-77f4-4dd7-92ed-e5b3a095e17d`, linked to https://github.com/hjaltedaniel/Portfolio.

Verified in Netlify on 2 October 2026: production branch **master**, build active, root base directory, publish directory `dist`, previews enabled for PRs to master. The old UI-selected Node 8 is superseded by Node 22 in the versioned `netlify.toml`. No production branch or domain has been renamed.

Work in a featurebranch and open a PR against master. GitHub Actions runs a clean npm install, build and tests; Netlify independently runs build and tests before deploying. Netlify preview builds set `CONTEXT=deploy-preview`; generated pages, robots.txt and a preview-only X-Robots-Tag header prevent indexing. Canonicals still point to hjaltedaniel.io.

Review screenshots, personal content and the Netlify preview before merging. Merging to master triggers the existing Netlify production deployment. The initial personal facts and contact details follow the owner-approved plan; articles still require separate owner approval. After release, verify HTTPS, Home/About/Writing, contact links, sitemap/RSS and the actual 404 response. If Netlify build configuration overrides unexpectedly prevent Node 22, correct the project's dependency setting rather than restoring the old Vue build.

The old Umbraco proxy rules are removed. There is no wildcard SPA rewrite: direct article addresses resolve to generated HTML, and missing addresses remain 404. Netlify Pretty URLs is already enabled. Hash-named Vite assets have one-year immutable cache; HTML retains Netlify's normal revalidation. Preview-only collaborator tooling may be blocked by the site's restrictive CSP; it isn't needed to review the page.

No deployment tokens or other secrets are needed in GitHub Actions; Netlify uses the existing Git integration. Never commit local secrets, output files or PDFs. Roll back through Netlify's deployment history if needed, without deleting the prior working deployment.
