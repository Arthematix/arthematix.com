#!/bin/sh
# Run after changing site.css or site.js, before publishing.
# Stamps both files' addresses in every page, so browsers never mix old and new files.
cd "$(dirname "$0")" || exit 1
for f in site.css site.js; do
  v=$(shasum "assets/$f" | cut -c1-8)
  for p in *.html */index.html; do
    sed "s#/assets/$f[^\"]*\"#/assets/$f?v=$v\"#" "$p" > "$p.tmp" && cat "$p.tmp" > "$p" && rm "$p.tmp"
  done
done
