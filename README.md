# arthematix.com

The Arthematix website. Plain HTML, CSS and one small script, with no build step and no tracking.

- `index.html`: home page
- `youvia/`, `mission/`, `support/`: main pages
- `privacy/`, `terms/`, `refunds/`, `legal/`: legal pages, linked from the bottom of Support
- `assets/site.css`: all styles
- `assets/site.js`: moves between pages without reloading. The site also works without it.
- `assets/mark.svg`: the logo mark

The side column is repeated in every page, so change it everywhere. Elements with the same `data-morph` value on two pages turn into each other when you move between them.

Preview locally with `python3 -m http.server 4180`.
