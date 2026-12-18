# Ahmed Chebbi · Portfolio

A single-page portfolio built with HTML, CSS and JavaScript. No build step or runtime dependencies are required.

## Local preview

Run `python -m http.server 8080 --bind 127.0.0.1 --directory public` from the repository root and open http://127.0.0.1:8080.

## Editing the site

- `public/index.html` contains the page content and gallery captions.
- `public/styles/site.css` and `public/scripts/site.js` control the layout, navigation, clock and motion preferences.
- `public/styles/gallery.css` and `public/scripts/gallery.js` control the project collages and expansion animation.
- `public/assets/` contains the project images, portrait, campus photos, certificates and downloadable CV.

Use only images approved for public display. Replace the SAEL mockups and update their captions together.

## Deployment

Import the repository in Vercel with the repository root as the project root. Use the Other preset and leave the build command empty. The output directory is set to `public` in `vercel.json`. Set the production branch to `main`. Once connected, pushes to that branch trigger production deployments.
