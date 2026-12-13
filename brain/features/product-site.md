# Product site

`nostragoalus.marcdown.dev` hosts the original animated welcome page, scoring guide,
screenshots, FAQ, direct Android download and privacy page. Open Nostragoalus links
to `goal.arzaroth.com`, where `/` sends guests to sign-in and players to Matches.
The final call to action links to `/matches`. The hero downloads the APK directly.
The footer link to `#android` reveals the release details and checksum even when
scripts are disabled. The game keeps `/about`, the changelog and `/about#android`. Its footer links back
to the product site in the current locale and to the English privacy page.

## Where it lives

`apps/site/` is a static [Astro](https://astro.build) project. Its HTML works without
scripts. Same-origin scripts enhance the banner, stars, theme and carousel. The
content security policy in `public/_headers` blocks inline scripts and styles.
The banner uses two springs for position and height. It stays docked until the
reader returns to the first 16 pixels of the page. Reduced motion keeps the
banner in the document flow. The footer has the language picker and theme toggle.
The theme follows the device by default. Switching back to the device theme
clears the local override. The product site uses the standard artwork and never reads
accounts, skin choices, scores or competition data from the game.

It is not a member of the root pnpm workspace. It has its own `pnpm-workspace.yaml`
and `pnpm-lock.yaml`, so it is installed and run on its own
(`pnpm -C apps/site install --frozen-lockfile`, `pnpm -C apps/site <script>`). Why:
[decisions.md](../decisions.md).

## What it reads from the rest of the repo

| Input | Used for |
|---|---|
| `shared/i18n-json/{en,fr,th,ar,tlh}.json` | `landing`, `home`, `nav`, `about`, `androidApp`, `faq`, `wrapped`, `footer` and `prefs` |
| `apps/web-nuxt/public/showcase/` and `showcase/dark/` | Eight screenshots resized to WebP in both themes |
| `apps/web-nuxt/public/brand/` | The mark and the wide banner with groups animated by `src/banner.ts` |
| `apps/web-nuxt/app/components/starfield.ts` | The same star field as the app sign-in page |
| `apps/site/src/release.json` | The Android build on offer (below) |

Vite uses the site's own `tsconfig.json` for all imports. Otherwise it looks up
the star field's nearest config, which extends a generated file under `.nuxt/`.
The site workflow installs only Astro and its dependencies, so that file is absent.

A change to any of these changes the site, and the next push to `master` publishes
it. The copy object is typed as the union of the five locale files, so removing or
renaming a key the site reads fails `astro check` while the web gate stays green.
That is why the site gate is a job of its own in `ci.yml` and a step of the release.

## Languages

The home page exists in the five locales: `/`, `/fr/`, `/th/`, `/ar/` (right to
left) and `/tlh/`. The few strings the app has no key for (the navigation labels,
the skip link, the privacy link) live in `src/copy.ts`, not in `shared/i18n-json`,
which stays the app's.

`fill` in `src/copy.ts` substitutes named placeholders. The output scan rejects
unexpanded placeholders, plural forms and vue-i18n links.

The privacy page is English only (`src/privacy.ts`). The translated pages link to it
and say which language it is in.

## The Android download

`src/release.json` is a copy of the sidecar that publishes a build (see
[app-downloads.md](app-downloads.md)). `apk-publish` writes it right after the
sidecar, and only once the same build checks out on the domain the page links (same
headers, same SHA-256), so the page cannot name a file its own link does not serve. A
publish to another bucket leaves the site's manifest alone. The page takes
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
- `.github/workflows/site.yml` runs on every push to `master`, and on demand. It has
  no path filter, because the pages are built from files outside `apps/site`. Two
  jobs: `build` gates and builds with no secret and hands `dist` over as an artifact;
  `deploy` installs without running any install script and runs `wrangler deploy`, so
  nothing the build executed shares a machine with the token. `deploy` is skipped on
  any ref but `master`.
- The repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` authorise it
  (the account id is also in `wrangler.jsonc`, the same value). `mise run site-deploy`
  does the same by hand with `CLOUDFLARE_API_TOKEN` in the environment.
- The R2 bucket `nostragoalus` answers on `r2.goal.arzaroth.com` and on
  `r2.nostragoalus.marcdown.dev`. The first stays for good: shipped builds and the
  server name it.

## Gate

`pnpm -C apps/site gate` (or `mise run site-check`) runs `astro check`, the manifest
tests (`node --test`), the build, then `scripts/scan-dist.mjs` over the built pages.
It checks links and fragments, download URLs and digests, raw locale syntax and
the CSP restrictions. Scripts must be external files under `/_astro/` or `/theme.js`.

`mise run site-e2e` runs the gate and the Chromium tests in `apps/site/tests`.
Install the browser once with `pnpm -C apps/site exec playwright install --only-shell chromium`
after the site install. Playwright serves the built files from disk with the deployed
CSP. It checks all five home pages, banner navigation, mobile and wide layouts,
theme changes, the carousel, reduced motion and access without JavaScript.

## The privacy page is a description of the app

`src/privacy.ts` says what the game stores (account, sessions with IP address and
browser, picks), who can see it (public rankings and profiles, the public prediction
ledger, the prize-holder email export), what the server can and cannot read of the
chat, which third parties the browser and the server contact, what deleting an account
removes and what it leaves, and that nothing tracks anyone. A change to any of
that in the app has to change this page and `policyDate` in `src/copy.ts`.

## Sources

- [apps/site/src/copy.ts](../../apps/site/src/copy.ts) (locales, links, the site-only strings)
- [apps/site/src/components/](../../apps/site/src/components/) (one file per section)
- [apps/site/src/privacy.ts](../../apps/site/src/privacy.ts)
- [apps/site/src/release.ts](../../apps/site/src/release.ts), [apps/site/scripts/release.mjs](../../apps/site/scripts/release.mjs)
- [apps/site/scripts/scan-dist.mjs](../../apps/site/scripts/scan-dist.mjs)
- [apps/site/wrangler.jsonc](../../apps/site/wrangler.jsonc), [.github/workflows/site.yml](../../.github/workflows/site.yml)
