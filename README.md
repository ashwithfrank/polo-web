# Polo Web Tools

Free PDF and image tools that run entirely in your browser, by **AlphaOmega Studio**.
Files are never uploaded. Web companion to the Android app
[Polo: File Manager & Tools](https://play.google.com/store/apps/details?id=com.aos.polo).

**Live site:** <https://ashwithfrank.github.io/polo-web/>

## Tools

| Tool | What it does |
| --- | --- |
| Images to PDF | Reorder and rotate pictures, choose page size, orientation and margins |
| Merge PDF | Join several PDFs in the order you choose |
| Organise PDF | Reorder, rotate, delete and extract pages, with page previews |
| Image converter | Compress, resize and convert to JPG, PNG or WebP; download one by one or as a ZIP |
| PDF to Images | Save all or selected pages as JPG or PNG at 96, 150 or 300 dpi |

## Features

- Works offline after the first visit and can be installed like an app
- Light and dark themes, true black, and the seven accent colours from Polo
- Saved default options
- Share the site, or share a finished file (where the browser supports it)
- Drag and drop, and paste for pictures and files
- No accounts, ads, cookies or analytics

## Known limits

- Password-protected PDFs are not accepted. Merge and Organise also refuse restricted PDFs.
- Bookmarks are not carried over, and fillable forms may not work in a merged or edited file.
- Very large files can run out of memory on a phone.
- Saving as WebP depends on the browser.
- Feedback goes to GitHub Issues, which needs a GitHub account.

## Run it on your PC

Needs Node.js 22.13 or newer.

```
npm install
npm run dev
```

To test offline use, run `npm run build` and then `npm run preview`
(the dev server has no offline support).

## Publish an update

Every push to `main` builds and deploys the site with GitHub Actions.

```
git add .
git commit -m "Describe the change"
git push
```

An open copy of the site then shows **Update available**; press **Reload**.

## Project layout

```
build/layout.ts      shared top bar, menu, footer, bottom navigation and link preview tags
*.html, tools/       one page each: only title, description and content
src/tools-list.ts    the list of tools used by the menu and home page
src/tools/           one script per tool
src/lib/             PDF, image, ZIP, download and settings helpers
src/ui/              menu, theme, share, install, icons
src/styles/          colours and layout
public/og/           1200×630 link preview pictures
scripts/             copies the PDF.js data files before a build
```

The base path in `vite.config.ts` must match the repository name (`/polo-web/`).
Link preview addresses are set in `build/layout.ts`.

## Privacy

Files are processed on the device. A content security policy stops the pages from
contacting other servers. Settings are stored in the browser. The site is hosted on
GitHub Pages, and GitHub may log visitors' IP addresses.

## Changes

- **1.0.0**: New design with top bar, menu and bottom navigation. About and Settings pages,
  share, feedback and install. Image converter and PDF to Images.
- **0.3.0**: Organise PDF. Preview images for shared links. Fixed tall pictures being cut off in previews.
- **0.2.0**: Merge PDF. Dark brown text on orange buttons.
- **0.1.0**: Home page, Images to PDF, offline support.

## Developer

Ashwith Frank, AlphaOmega Studio · [GitHub](https://github.com/ashwithfrank)
