# Christmas 2027

A miniature Christmas village inside a glass snow globe. The village, falling snow, lighting and music are generated in the browser. The Phase 1 application runs entirely on the client.

[Open the owner-private snow globe on ChatGPT Sites](https://christmas-2027-snow-globe.fairybrioche4.chatgpt.site)

## Exploring

Drag to orbit the globe, scroll to zoom, or use a two-finger pinch on a touch screen. With the globe focused, the arrow keys rotate and the plus and minus keys zoom. Reset view returns to the opening composition. Slow rotation begins after twelve seconds of inactivity. Reduced-motion preferences disable idle rotation and snowfall.

Click the decorated tree to change its lights and snowfall, the cottage to toggle its windows and chimney, or the snowman to see it wave. The buttons beneath the globe activate the same interactions from a keyboard. Sound off/on controls the synthesized music box, winter wind and interaction chimes.

## Build

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

`npm run build` type-checks the TypeScript and writes a self-contained static site to `dist/`. Use `npm run preview` to serve the production build. The interactive renderer requires WebGL 2. Fullscreen is offered when the browser permits it.

## Source and publication

GitHub is the source of truth. The Sites source remote receives the same commit as GitHub. The production archive contains the tracked `.openai/hosting.json` and the `dist/` directory built from that commit. Deploy the archive to the private Site specified in the manifest.

`src/model.ts` constructs the clay village, `src/world.ts` renders and animates it, `src/audio.ts` synthesizes its sound, and `src/main.ts` connects the controls. Text and fonts are served with the site. No network service is needed during exploration.
