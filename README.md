# Christmas 2027

[Open the snow globe](https://christmas-2027-snow-globe.fairybrioche4.chatgpt.site) · [UX decisions](docs/christmas-2027-ux-brainstorm.md) · [V2 specification](docs/christmas-snow-globe-v2.md)

The village is a client-side Three.js scene with 13 cottages, a café, a Christmas tree and a frozen lake. The app generates the models, card illustrations, music and effects locally. It requires WebGL 2 and serves its fonts with the site.

## Explore

- Rotate the globe, shake the snow and select **Explore Village**. Drag to orbit, scroll or pinch to zoom, and use Shift-drag, right-drag or two fingers to pan in Village View. Arrow keys rotate a focused canvas. Plus and minus adjust zoom.
- The two magnifying glasses lead to fixed positions by the tree and lake. Drag to look around. **Back to Village** and Escape return to the saved angle, pan and zoom.
- Select a hanging card for a fixed close-up, then select it again to read. At the foot of the tree a single tap opens the card. Close with the corner button, the backdrop or Escape.
- Look for green parasols and tap the broad café window. The music box on the table cycles through three tracks. The selection persists when leaving the café. Sound starts muted.
- Tap lamps, cottages, chimneys, the tree, the ice, snowmen and some smaller firs. Watch for a sleigh overhead.

## Run and verify

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for camera, scene, input and audio scheduling checks. The scene tests use Three.js geometry and synthetic input with stubbed drawing calls. They do not measure WebGL frame rates, perceived motion or real-device usability.

Run `npm run build` for type checking and a production build in `dist/`. The static hosting manifest is in `.openai/hosting.json`.
