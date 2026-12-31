# Vismay × Avani — A little universe

A cinematic, responsive proposal experience built with Three.js and GSAP.

## Run locally
Because this uses JavaScript modules, serve the folder over HTTP (don't double-click `index.html`).

```bash
python -m http.server 8000
```
Then open http://localhost:8000

## Personalize
- Replace `assets/our-moment.jpeg` with another photo if you want.
- Edit the story copy in `index.html`.
- The song button reveals the Spotify embed for The Walters — "I Love You So". Playback is controlled by Spotify and may require a click/sign-in.
- The date and Hinge conversation are based on the details supplied.

## Deploy
Upload the folder to GitHub Pages, Netlify, or Vercel as a static site. No build step is required; the Three.js and GSAP modules load from CDNs.

## Notes
The flower scene uses custom Three.js geometry and spring-like motion. Browser autoplay restrictions mean music cannot reliably start without a user gesture.
