# Polo Web Tools

Small PDF and image tools that run in the browser, by AlphaOmega Studio.
Files are never uploaded. Companion to the Android app
[Polo: File Manager & Tools](https://play.google.com/store/apps/details?id=com.aos.polo).

Live site: <https://ashwithfrank.github.io/polo-web/>

## Tools

| Tool | Status | What it does |
| --- | --- | --- |
| Images to PDF | Ready | Reorder and rotate pictures, choose page size and margins |
| Merge PDF | Ready | Join several PDFs in the order you choose |
| Organise PDF | Planned | Extract, delete, rotate and reorder pages |
| Image converter | Planned | Compress, resize and convert images |
| PDF to Images | Planned | Save pages as pictures |

Works offline after the first visit. Light and dark themes.

### Known limits of Merge PDF

- Password-protected and restricted PDFs are not accepted.
- Bookmarks are not carried over, and fillable forms may not work in the merged file.
- Very large files can run out of memory on a phone.

## Run it on your PC

Needs Node.js 22.12 or newer.

```
npm install
npm run dev
```

Open the address it prints. To test offline use, run `npm run build` and then
`npm run preview` (the dev server has no offline support).

## Publish an update

Every push to `main` builds and deploys the site with GitHub Actions.

```
git add .
git commit -m "Describe the change"
git push
```

An open copy of the site then shows **Update available**; press **Reload**.

The base path in `vite.config.ts` must match the repository name (`/polo-web/`).

## Changes

- **0.2.0**: Merge PDF. Dark brown text on orange buttons, which is easier to read.
- **0.1.0**: Home page, Images to PDF, offline support.
