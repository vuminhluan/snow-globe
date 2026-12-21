# Christmas Snow Globe V2 delivery notes

See the [original product specification](christmas-snow-globe-v2.md) and [run instructions](../README.md).

## What changed

V1 placed a single cottage, decorated tree and snowman on a small curved snow surface. Its orbit camera, shared light flags and fixed object buttons assumed a single instance of each landmark. V2 uses one flat, symmetrical world for every view. Its 14 cottages surround Central Plaza and Winter Park. The paths form a connected graph of 28 stops and 39 two-way segments.

- **Models and terrain**. The Three.js clay shapes, decorative plinth, glass shader, snowman, tree and cottage designs come from V1. The new layout, painted paths and contact shading, garden clusters, benches, pond and horizon extend that model library. Six combinations of wall, roof and door colors vary across the cottages.
- **Navigation**. A camera rig replaces the OrbitControls integration. It handles orbiting, zoom, village panning, eased entry and exit, and eye-height walks. The same graph supplies path coordinates and selectable neighboring stops. The camera can look around during a walk. Exit interrupts both the walk and initial entry.
- **Interaction and effects**. Raycasting uses visible solid meshes to occlude objects behind them. Each lamp and cottage has independent illumination. Tree patterns persist with those light switches for the page lifetime. Smoke, waving, lake sparkles and a six-second snow burst decay separately. Camera commands never reconstruct the village. There is no browser storage.
- **Audio and interface**. The original Web Audio music box, fonts, globe mark, line icons, English interface, fullscreen support and WebGL fallback remain. V2 replaces the discovery buttons with view controls and district selection. A gesture enables music and randomized effects. The old continuous wind track was removed. All sound is synthesized locally.
- **Rendering**. Rigid parts are merged with vertex colors. Nearby meshes keep their rounded geometry. Distant meshes use simplified geometry and share materials with their detailed counterparts. The directional shadow map is cached, so it does not follow every small branch or snowman movement. Chimney smoke uses one instanced draw call. Snow is simulated in a vertex shader. The opening view went from 395,134 triangles and 316 draw calls in the first V2 build to 113,164 triangles and 247 calls after tuning.
- **Dependencies**. No packages were added or removed. Vite, TypeScript, Three.js and the local fonts retain their locked versions. The regression suite uses Node's built-in test runner and TypeScript stripping. Playwright and Chromium were external verification tools.

## Verification

Run `npm ci`, `npm test` and `npm run build` with Node.js 22.12 or newer. Use `npm run dev` for development or `npm run preview` after building. The static output is in `dist/`.

Six automated tests passed under Node 24.22.3. They cover reachability, walking clearance, district entry, zoom and pan, reset, walking constraints, free look, interruption, opening composition at eye level, and rotated approach paths. The clearance checks sample the routes against conservative object footprints.

Headless Chromium checks used Playwright and a 1280 × 800 viewport. The checks exercised direct object clicks for all six interaction types across the three modes, both entry controls, walking at each quality level, free look and blocked interaction during walking, exit mid-walk, reset, shake and settling, fullscreen, audio switching and reload. For repeatable interaction checks the development harness advanced the camera clock between clicks. The production timing run used normal animation frames. Screenshots were inspected for the opening globe, overhead view, three district entries and a walk from the plaza. Additional header and button bounds checks passed at 900 × 600, 1024 × 768, 1366 × 768 and 1920 × 1080.

Web Audio continued scheduling notes past the first 18.88-second loop and suspended on mute. The test verified audio graph activity. Listening quality and mix balance remain unverified.

## Performance and remaining release checks

The production build ran in headless Chromium 156.0.8078.79 on Linux with a two-CPU quota, device pixel ratio 1 and ANGLE Vulkan SwiftShader software rendering. FPS is the number of consecutive requestAnimationFrame intervals divided by elapsed time. Samples are short and reflect this specific machine.

| Scene                  | Preset | Intervals |  FPS |
| ---------------------- | ------ | --------: | ---: |
| Opening globe          | Low    |        12 | 2.33 |
| Opening globe          | Medium |        12 | 1.83 |
| Opening globe          | High   |        12 | 1.10 |
| Entering the plaza     | Medium |        11 | 0.92 |
| Standing in the plaza  | Medium |        12 | 0.82 |
| Walking from the plaza | Medium |        10 | 1.11 |

The test machine did not meet the 60 FPS objective. Walking and transitions showed substantial stutter on the software renderer. Hardware-accelerated desktop performance, long-session resource use, other browser engines and final release polish still need verification. The Vite build succeeds with a chunk-size warning for the main JavaScript bundle, which includes Three.js.

The default quality is Medium. Low caps pixel ratio at 0.78, Medium at 1.35, and High renders at 1.5–2. Snow budgets are 1,250, 2,450 and 4,000 particles respectively. Quality also sets the distance at which simplified meshes replace nearby models. The selected preset stays fixed until changed or the page reloads.

V2 targets desktop. The V1 pinch gesture, idle auto-rotation and shortcut buttons for individual objects are no longer present. The static WebGL fallback uses the original V1 illustration.
