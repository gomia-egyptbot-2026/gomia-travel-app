# gomia-travel-app

Static site for gomiatravel.net, served by Vercel.

## How a deploy reaches the site

Vercel serves only repo-root files named `N-name.ext`, and renames each one to `name.ext` with the prefix stripped. The build copies them in sorted filename order, so when two files map to the same output name the one whose full filename sorts last wins. The upload page always prefixes a new file with 1 or 2, which sorts before an existing `3-catalog.json` and is therefore ignored. To replace a served file, create it with an explicit higher prefix, such as `9-catalog.json`. A deploy is only real when the served file changes: check the size and the contents of the live URL after every deploy, never the repo alone.
# gomia-travel-app

Static site for gomiatravel.net, served by Vercel.

## How a deploy reaches the site

Vercel serves only repo-root files named `N-name.ext`, and rena# gomia-travel-app

Static site for gomiatravel.net, served by Vercel.

## How a deploy reaches the site

Vercel serves only repo-root files named `N-name.ext`, and renames each one to `name.ext` with the prefix stripped. The build copies them in sorted filename order, so when two files map to the same output name the one whose full filename sorts last wins. The upload page always prefixes a new file with 1 or 2, which sorts before an existing `3-catalog.json` and is therefore ignored. To replace a served file, create it with an explicit higher prefix, such as `9-catalog.json`. A deploy is only real when the served file changes: check the size and the contents of the live URL after every deploy, never the repo alone.
