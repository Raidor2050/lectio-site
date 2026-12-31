# Lit website

Lit was called Lectio until Dec 30, 2026. This site lives in the `lit` repository; the app and its releases keep their old repository names.

The landing page for [Lit](https://raidor2050.github.io/lit/), a fluid, animated ebook reader for Android and Windows.

Plain HTML, CSS and JavaScript with no build step and no dependencies. GitHub Pages serves it straight from `main`.

- `index.html`: the page
- `assets/css/site.css`: styles. The page is laid out as a book: a cover that opens, six chapters, a ribbon bookmark that tracks your place
- `assets/js/curl.js`: the interactive book with curl, slide, flip and scroll page turns
- `assets/js/site.js`: reveals, ambience, demos (themes, ribbon, read aloud, Insights, quiz) and download buttons

## Downloads

The download buttons read the latest release of `Raidor2050/lectio-releases` from the GitHub API and link straight to its `.apk` and Windows installer. If the API can't be reached they fall back to the releases page, so the buttons keep working as new versions land.

## Run locally

```
npx http-server -p 8080 -c-1 .
```
