# Header and navigation review — 2026-12-24

## Scope and causes

This change uses the Standard and Domains anchor migration branch (`31f3d42`) as its base. It changes the shared header, navigation styles and behavior, and the related locale labels and HTML validation. It does not change teaching content, API references, public Vix interfaces or release data.

The old masthead and main navigation occupied two rows on desktop. At 430 CSS px and below, `.mast-actions` expanded to the full width and made a third visual row. The main navigation always used horizontal overflow, so mobile visitors saw clipped links and a scrollbar. The document shell used a fixed `100vh - 210px` height assumption despite these changing header heights. The sidebar used `100dvh` for its sticky height and restored disclosure states from `sessionStorage` after first paint. On a Files guide load, that restoration produced a measured layout shift of 0.1503, with sidebar groups identified as the shifting elements.

## Layout and behavior

- At widths above 1320 CSS px, the header is one line: official fox logo and Vix.cpp, five primary links, Registry and GitHub, language, and theme. Community and News remain available in the compact menu and footer. The compact menu is used at 1320 px and below; the separate documentation bar appears at 800 px and below.
- Registry uses a package outline, GitHub its existing logo, and both show an external-link arrow. Visited colors remain available in article content but not navigation.
- The compact menu uses native `details` and works without JavaScript. JavaScript closes it on Escape and outside pointer input. The mobile documentation bar opens the existing sidebar in a fixed panel, with a separate search control. With JavaScript disabled, its fallback link reaches the sidebar, which stays in document flow.
- The header is sticky with a fixed height at each breakpoint. The body uses a flex column with a small viewport minimum height; the footer stays in document flow. The desktop sidebar is sticky and scrolls independently. The mobile sidebar panel does not resize the article when opened. Scroll containment prevents wheel chaining from these panels into the document.
- Anchor offset follows the header height, including the mobile documentation bar. The chapter tracker only changes the active sidebar entry during document scroll; it does not reposition the article. The initial sidebar disclosure state comes from generated HTML, avoiding a post-paint layout change. Same-document chapter navigation retains native fragments and browser history.

## Browser validation

Chromium headless was tested at 320, 360, 375, 390, 414, 430, 440, 768, 820, 1024, 1280, 1440 and 1920 CSS px in English and French. The resulting 26 width/locale checks had no global horizontal overflow. At 390 px, the documentation header fell from 162 px before to 109 px after; at 1280 px it fell from 123 px to 65 px. The compact breakpoint was selected after the full French labels fit on one line at 1440 px.

Ten representative routes (home, documentation, Results, Time, Files, Network, a Result API reference, Toolchain, Downloads and Releases) were loaded in both locales, both themes and mobile/desktop viewports: 80 Chromium page loads. All had zero global horizontal overflow and zero layout shift entries during the sampled initial load after the sidebar fix. The previous Files load reproduced a 0.1503 shift; the same diagnostic produced no shift entries after the fix. These are local browser observations, not a field performance guarantee.

Forty-four scroll checkpoints on Results and Files covered top, intermediate, bottom and return positions at 390 and 1440 px. The header stayed at the top with constant height; the footer entered naturally after the article. Scrolling the desktop sidebar or mobile documentation panel did not change document `scrollY`. Opening and closing the menu, changing theme, and focusing search preserved reading position. Enter, Tab and Escape were exercised on both menus. An anchor click selected its chapter, and a language change preserved the equivalent fragment.

The earlier anchor-navigation browser test was rerun: a same-page chapter click made zero additional HTML document requests; old fragments, direct anchors, history and no-JavaScript anchor loading passed. Firefox headless screenshots were inspected at 390 and 1440 px in French. Safari/WebKit and physical devices were not available; Firefox validation here was visual, while the interaction matrix ran in Chromium. Browser chrome/address-bar changes and actual rotation were not reproduced on physical devices.

## Before and after captures

| View | Before | After |
|---|---|---|
| Mobile, 390 px | [Before](assets/header-navigation/vix-header-before-390.png) | [After](assets/header-navigation/vix-header-after-390.png) |
| Compact desktop, 1280 px | [Before](assets/header-navigation/vix-header-before-1280.png) | [After](assets/header-navigation/vix-header-after-1280.png) |

Additional captures: [French desktop](assets/header-navigation/vix-header-fr-desktop.png), [mobile site menu](assets/header-navigation/vix-header-menu-mobile.png), [mobile documentation panel](assets/header-navigation/vix-header-docs-mobile.png).

## Size and validation

| Local artifact, gzip bytes | Before | After |
|---|---:|---:|
| Home HTML | 5,391 | 5,671 |
| Results HTML | 27,741 | 28,185 |
| Files HTML | 94,339 | 94,768 |
| Shared CSS | 9,156 | 9,906 |
| Shared JavaScript | 4,793 | 4,996 |

The site remains static and adds no frontend dependency. The HTML increase reflects the compact navigation markup; this review does not claim a loading speed improvement.

`npm run build` produced 1,244 pages. `npm run check` passed, including internal links, API reference coverage, publication and language checks. The localization inventory still reports three outdated Completion API translations already present on the base branch. `git diff --check` passed. Production deployment remains subject to review.
