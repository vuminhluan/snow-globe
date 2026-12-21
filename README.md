# Christmas Snow Globe V2

Explore Christmas 2027 in a miniature village with 14 cottages, a central Christmas tree and a frozen lake. The application builds its 3D models, textures, music and sound effects in the browser. A desktop browser with hardware-accelerated WebGL 2 is recommended.

[Open the owner-private snow globe on ChatGPT Sites](https://christmas-2027-snow-globe.fairybrioche4.chatgpt.site)

[Product specification](docs/christmas-snow-globe-v2.md) · [Implementation and verification](docs/v2-delivery.md)

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for the navigation and camera checks. Run `npm run build` to type-check the app and generate the static files in `dist/`. Serve the production build with `npm run preview`. The hosting manifest remains in `.openai/hosting.json`. No server-side application, API key or external asset host is needed.

## Explore

- **Globe View** opens with the entire village in its glass shell. Drag to orbit, scroll to zoom and use **Shake** for a snowstorm. The circular arrow restores the opening view.
- **Village View** moves closer and fades out the glass. Shift-drag or right-drag to pan. With the canvas focused, arrow keys rotate the view and plus or minus adjusts zoom.
- **Enter Village** starts at Central Plaza. Use its chevron to choose Residential or Winter Park. Look around by dragging. Click a ring to walk to the next stop. You can keep looking around and use **Exit village** during the walk. Click objects once you arrive.
- Click the tree to cycle through lighting patterns. Click each cottage or street lamp to switch its lights. Try a chimney, snowman or the lake for a temporary effect.
- **Sound** starts the music box and effects. The sliders icon controls graphics quality. Fullscreen appears when supported. Reloading restores the initial world, camera, muted audio and Medium graphics.
