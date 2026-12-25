# Snowbound Village

[Open the snow globe](https://christmas-2027-snow-globe.fairybrioche4.chatgpt.site) · [UX decisions](docs/christmas-2027-ux-brainstorm.md) · [V2 specification](docs/christmas-snow-globe-v2.md) · [Playtest Update 7](docs/christmas-2027-playtest-update-7-spec.md) · [Playtest Update 8](docs/christmas-2027-playtest-update-8-spec.md)

The village is a client-side Three.js scene with 12 cottages, a café, a Christmas tree and a frozen lake. It requires WebGL 2. The app generates models, card illustrations and music locally. It serves its own fonts and loads short clips from `public/sounds/` when sound is enabled.

## Explore

- Rotate the globe, shake the snow and select **Explore Village**. Drag to orbit, scroll or pinch to zoom, and use Shift-drag, right-drag or two fingers to pan in Village View. Arrow keys rotate a focused canvas. Plus and minus adjust zoom. **Hide controls** hides the bottom bar and gesture hints. The sound button and **Show controls** remain at the top.
- The magnifying glass takes you to the foot of the tree. Pan and zoom in Village View to explore the lake. Drag to look around. **Back to Village** and Escape return to the saved angle, pan and zoom.
- Select a hanging card for a fixed close-up, then select it again to read. At the foot of the tree a single tap opens the card. Close with the corner button, the backdrop or Escape.
- Look for green parasols and tap the broad café window. The music box on the counter cycles through four tracks, including an instrumental adaptation of J. L. Pierpont’s *Jingle Bells*. The selection persists when leaving the café. Sound starts muted.
- Tap lamps, cottages, chimneys, the tree, the ice, snowmen and some smaller firs. Watch for a sleigh overhead and tap it to drop presents before it reaches the cloud.
- Follow the paw prints beside the café, look for a red ribbon on a small fir and find a red hat tip beside a cottage path. Five rings within five seconds drop the bell into the snow.
- Discoveries can unlock illustrated achievements. Select a notification or the trophy to see the collection, share it or save a PNG. Progress lasts until reload, including when sound is off.

## Run and verify

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for camera, scene, input and audio scheduling checks. The scene tests use Three.js geometry and synthetic input with stubbed drawing calls. They do not measure WebGL frame rates, perceived motion or real-device usability.

Run `npm run build` for type checking and a production build in `dist/`. The static hosting manifest is in `.openai/hosting.json`.

## Deploy to GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) tests and builds the site on pushes to `main`, then publishes `dist/` to GitHub Pages. The Pages build uses relative asset paths so it works under a repository URL or a custom domain. The regular `npm run build` remains available for OpenAI Sites.

1. In the GitHub repository, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
2. Commit and push the changes to `main`. The workflow also supports a manual run from **Actions → Deploy to GitHub Pages → Run workflow** on `main`.
3. Open the successful workflow run or **Settings → Pages** to find the published URL. Enable **Enforce HTTPS** if it is not already enabled.

To check the same build locally, run `npm run build:pages`. It verifies the built asset paths and copies of the public files. Test sound and image sharing on the published HTTPS site, since browser permissions vary.

## Social link previews

The page includes Open Graph and X Card metadata for the GitHub Pages URL. The shared 1200 × 630 image lives at `public/social-preview-v1.png`. When replacing it, use a new filename and update the image URLs in `index.html` to help social platforms refresh cached previews. If the public URL changes, update the canonical and social URLs in `index.html` as well.
