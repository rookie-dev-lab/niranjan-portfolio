#!/bin/sh
# Builds the dev preview site (dev.niranjanreddy.in) into ./dist.
# Used by Cloudflare Pages. Copies the site, then makes sure the preview
# never claims the real domain or shows up in search engines.
set -e
rm -rf dist
mkdir dist
cp -R index.html 404.html favicon.svg assets work dist/
# Do NOT copy CNAME: that file is only for the production site.
printf 'User-agent: *\nDisallow: /\n' > dist/robots.txt
printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > dist/_headers
# Belt and braces: noindex meta tag on every page.
for f in dist/*.html dist/work/*.html; do
  sed -i 's#<head>#<head>\n  <meta name="robots" content="noindex, nofollow" />#' "$f"
done
# Canonical links point to the real site, which is correct for a copy.
echo "Preview built in dist/"
