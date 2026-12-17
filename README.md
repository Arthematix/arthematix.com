# arthematix.com

The Arthematix website. Plain HTML, CSS and one small script, with no build step and no tracking.

- `index.html`: home page
- `youvia/`, `mission/`, `support/`: main pages
- `privacy/`, `terms/`, `refunds/`, `legal/`: legal pages, linked from the bottom of every page
- `assets/site.css`: all styles
- `assets/site.js`: moves between pages without reloading. The site also works without it.
- `assets/mark.svg`: the logo mark

The side column and the legal links are repeated in every page, so change them everywhere. Elements with the same `data-morph` value on two pages turn into each other when you move between them.

## Rules

- Everything you can click or tap is at least 44 by 44 pixels, and no two targets overlap.
- On every product page, the link to the product's own website opens in a new window and shows the new window icon, as in `youvia/`. Links within this site keep the plain arrow.

Preview locally with `python3 -m http.server 4180`.
