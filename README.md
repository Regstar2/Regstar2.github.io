# Regstar GitHub Pages

[English](https://regstar2.github.io/) · [Русский](https://regstar2.github.io/ru/)

Static portfolio for [Regstar2](https://github.com/Regstar2). GitHub Pages serves the HTML directly. No build step, external fonts or runtime GitHub API calls are needed.

## Local review

Serve the repository root with `python -m http.server 8080 --bind 127.0.0.1` and open [localhost:8080](http://127.0.0.1:8080/). Use the site root for absolute links.

For browser regression checks, run `node _checks/portfolio.cjs` with Playwright and its Chromium browser available. The script starts a temporary local server. It checks every portfolio page and privacy page, expands details, decodes images and tests five viewport widths. It also exercises keyboard navigation, the project catalog, switching languages and opening the download list. To save review screenshots, set `PREVIEW_DIR` to an existing directory outside the site.

## Publishing checklist

- Check repository visibility on GitHub immediately before publication. List only public projects. Omit the account profile and this website. Remove references to projects that become private. Never publish material from private issues, pull requests or branches.
- Update both landing pages and both project pages together. Keep the English route under `/projects/<slug>/` and Russian under `/projects/<slug>/ru/`. Match the slug, release tag, download links, structured data and sitemap. Keep existing deep links.
- Check the README and published GitHub releases, including prerelease flags and version suffixes. Use published asset names verbatim. Keep stable downloads accessible alongside release candidates. Source-only projects should describe their actual stage.
- Refresh stars, package downloads and the snapshot date across both locales together. Sum download_count across published GitHub releases including previews. Count APK, EXE, binary ZIP and pwdtt-linux-amd64 assets. Exclude source archives, checksums, manifests and store bundles. These totals count files downloaded, including updates.
- Link each contribution to its public commit and credit upstream projects. Reuse the project galleries for featured screenshots. Check the recommended package against the expanded list and JSON-LD. Use the universal APK for TgWsProxy Android and prefer stable installers where available.
- Check keyboard focus, both themes, small and large screens, search and the empty state. Preserve verification files, app-ads.txt and the text and URLs of app privacy policies.

## Assets and presentation

- `assets/ui/` contains the Regstar web tokens and components from version 1.3.0. Shared layout lives in `styles.css`, project-specific layout in `projects/project.css`. The hero name uses a larger wordmark. The site defaults to dark and stores the visitor's theme preference locally.
- Brand marks belong to Regstar. Inter web subsets include Latin and Cyrillic, sourced from DnsSwitcher. See [SIL Open Font License](assets/fonts/OFL.txt).
- Project icons and screenshot previews come from the respective public project repositories. Original images open from each gallery. The cover illustration is an original AI-generated pixel art cat.
- `theme.js` restores the theme before paint. `script.js` manages navigation, the catalog and the original footer easter egg. The catalog query and category can be shared via `?q=...` and `?group=...`.
