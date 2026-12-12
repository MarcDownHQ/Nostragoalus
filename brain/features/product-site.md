# Product site

`nostragoalus.marcdown.dev` is the static page that presents the game: the pitch,
the features, the scoring tiers, screenshots, the Android download, a short about
block and a privacy page. It is one of the MarcDown product sites and is hosted the
way they are, on Cloudflare. The game itself stays at `goal.arzaroth.com`: the site
links to it and nothing redirects.

## Where it lives

`apps/site/` is an [Astro](https://astro.build) project. It builds to plain HTML and
CSS with no client script: the `Content-Security-Policy` in `public/_headers` says
`script-src 'none'`, and the gate fails a page that carries one.

It is not a member of the root pnpm workspace. It has its own `pnpm-workspace.yaml`
and `pnpm-lock.yaml`, so it is installed and run on its own
(`pnpm -C apps/site install --frozen-lockfile`, `pnpm -C apps/site <script>`). Why:
[decisions.md](../decisions.md).

## What it reads from the rest of the repo

| Input | Used for |
|---|---|
| `shared/i18n-json/{en,fr,th,ar,tlh}.json` | Every sentence of the home page: `landing.*`, `about.*`, `androidApp.*`, `home.getStarted`, `footer.source`, `prefs.language` |
| `apps/web-nuxt/public/showcase/` and `showcase/dark/` | The eight screenshots, resized to WebP at build time. The dark set is served under `prefers-color-scheme: dark` |
| `apps/web-nuxt/public/brand/mark.svg` | The emblem in the header, the hero and the footer |
| `apps/site/src/release.json` | The Android build on offer (below) |

A change to any of these changes the site, and the next push to `master` publishes
it. The copy object is typed as the union of the five locale files, so removing or
renaming a key the site reads fails `astro check` while the web gate stays green.
That is why the site gate is a job of its own in `ci.yml` and a step of the release.

## Languages

The home page exists in the five locales: `/`, `/fr/`, `/th/`, `/ar/` (right to
left) and `/tlh/`. The few strings the app has no key for (the navigation labels,
the skip link, the privacy link) live in `src/copy.ts`, not in `shared/i18n-json`,
which stays the app's.

The privacy page is English only (`src/privacy.ts`). The translated pages link to it
and say which language it is in.

## The Android download

`src/release.json` is a copy of the sidecar that publishes a build (see
[app-downloads.md](app-downloads.md)). `apk-publish` writes it right after the
sidecar, so the page cannot name a file that is not in the bucket yet. The page takes
the version, the size, the date and the SHA-256 from it.

The link goes to `https://r2.nostragoalus.marcdown.dev/apk/nostragoalus-<version>.apk`,
the bucket's second custom domain. The manifest still names `r2.goal.arzaroth.com`,
because the server accepts a sidecar on that host only: `scripts/release.mjs` maps one
host to the other, refuses any other, and is shared by the page and the tests. An
empty manifest (`{}`) means no build, and the page says so.

To put a new APK on the site: run `apk-publish`, commit `apps/site/src/release.json`,
push `master`.

## Hosting and deploy

- An assets-only Cloudflare Worker, `nostragoalus-site`, in the MarcDown account,
  with the custom domain `nostragoalus.marcdown.dev` (`apps/site/wrangler.jsonc`,
  wrangler pinned to 4.167.0). No Worker script.
- `.github/workflows/site.yml` gates, builds and runs `wrangler deploy` on every push
  to `master`, and on demand. It has no path filter, because the pages are built from
  files outside `apps/site`.
- The repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` authorise it.
  `mise run site-deploy` does the same by hand with `CLOUDFLARE_API_TOKEN` in the
  environment.
- The R2 bucket `nostragoalus` answers on `r2.goal.arzaroth.com` and on
  `r2.nostragoalus.marcdown.dev`. The first stays for good: shipped builds and the
  server name it.

## Gate

`pnpm -C apps/site gate` (or `mise run site-check`) runs `astro check`, the manifest
tests (`node --test`), the build, then `scripts/scan-dist.mjs` over the built pages:
every page exists, none carries a script, an em-dash or the old bucket host, every
internal link resolves, and each home page has the download link and the digest.

## The privacy page is a description of the app

`src/privacy.ts` says what the game stores (account, sessions with IP address and
browser, picks), what the server can and cannot read of the chat, which third parties
the browser and the server contact, and that nothing tracks anyone. A change to any of
that in the app has to change this page and `policyDate` in `src/copy.ts`.

## Sources

- [apps/site/src/copy.ts](../../apps/site/src/copy.ts) (locales, links, the site-only strings)
- [apps/site/src/components/](../../apps/site/src/components/) (one file per section)
- [apps/site/src/privacy.ts](../../apps/site/src/privacy.ts)
- [apps/site/src/release.ts](../../apps/site/src/release.ts), [apps/site/scripts/release.mjs](../../apps/site/scripts/release.mjs)
- [apps/site/scripts/scan-dist.mjs](../../apps/site/scripts/scan-dist.mjs)
- [apps/site/wrangler.jsonc](../../apps/site/wrangler.jsonc), [.github/workflows/site.yml](../../.github/workflows/site.yml)
