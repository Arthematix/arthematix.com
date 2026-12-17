# arthematix.com

The Arthematix website. Plain HTML, CSS and one small script, with no build step and no tracking.

- `index.html`: home page
- `youvia/`, `mission/`, `support/`: main pages
- `privacy/`, `terms/`, `refunds/`, `legal/`: legal pages, linked from the bottom of every page
- `assets/site.css`: all styles
- `assets/site.js`: moves between pages without reloading. The site also works without it.
- `assets/mark.svg`: the logo mark

The footer is repeated in every page, so change it everywhere. Every page except home starts with the same title area: Back on the left, the page title in the centre. Elements with the same `data-morph` value on two pages turn into each other when you move between them.

## Rules

- Everything you can click or tap is at least 44 by 44 pixels, and no two targets overlap.
- After changing `site.css` or `site.js`, run `sh version.sh` before publishing, so visitors get the new files straight away.
- On phones the main navigation is a bar at the bottom of the screen: the logo on home, Back on every other page, then the main links.
- Back returns to the page the visitor came from. Its own link is only used when they landed there directly.
- The logo never fades or changes on hover. Only the cursor does.
- On every product page, the link to the product's own website opens in a new window and shows the new window icon, as in `youvia/`. Links within this site keep the plain arrow.

Preview locally with `python3 -m http.server 4180`.
