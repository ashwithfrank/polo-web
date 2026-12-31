# Polo Web Tools

Small PDF and image tools that run in the browser, by AlphaOmega Studio.
Files are never uploaded. Companion to the Android app
[Polo: File Manager & Tools](https://play.google.com/store/apps/details?id=com.aos.polo).

## Run it on your PC

Needs Node.js 22.12 or newer.

```
npm install
npm run dev
```

Open the address it prints. To test offline use, run `npm run build` and then
`npm run preview` (the dev server has no offline support).

## Publish

1. Create an empty public repository named `polo-web` on GitHub.
2. In that repository: **Settings > Pages > Source: GitHub Actions**.
3. In this folder:

```
git init -b main
git add .
git commit -m "Polo Web Tools: Images to PDF"
git remote add origin https://github.com/ashwithfrank/polo-web.git
git push -u origin main
```

The site appears at `https://ashwithfrank.github.io/polo-web/`.

If you choose another repository name, change `base` in `vite.config.ts`.

## Tools

- [x] Images to PDF
- [ ] Merge PDF
- [ ] Organise PDF
- [ ] Image converter
- [ ] PDF to Images
