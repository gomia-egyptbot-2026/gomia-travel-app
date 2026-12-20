# How this site is deployed

Vercel builds this repo into `dist/` with a custom build command (Project → Settings → Build):

```
mkdir -p dist && for f in [0-9]*-*; do cp "$f" "dist/${f#*-}"; done \
  && for f in *; do case "$f" in [0-9]*-*) ;; *) [ -f "$f" ] && cp -n "$f" "dist/$f";; esac; done \
  && ([ -d .well-known ] && cp -r .well-known dist/ || true) \
  && cp app.js dist/app.js
```

What that means:

- Files whose names start with digits and a dash (`123-page.html`) are copied into the output with the numeric prefix stripped. The page files use this.
- Plain files are copied without overwriting anything already placed.
- **`app.js` at the repository root is copied last and always wins.** Edit `app.js` here; that is the file the site serves.
- The long `999…-app.js` copies are leftovers from an earlier upload tool that prefixed names. They are no longer used for `app.js` but are still copied to `dist/` under the same long name. Delete them when convenient.
