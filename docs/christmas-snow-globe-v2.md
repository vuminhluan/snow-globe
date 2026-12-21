# Christmas Snow Globe V2

## Product Specification

---

## 1\. Project Overview

| Property | Description |
| --- | --- |
| Project Name | Christmas Snow Globe |
| Project Version | V2 |
| Theme | Christmas 2027 |
| Product Type | Interactive 3D Web Experience |
| Development Approach | AI-driven Development |
| Development Agent | OpenAI Codex |
| Target Platform | Desktop-first Web |
| Visual Style | Simplified Clay Style |
| Experience Style | Cozy Exploration |
| Release Target | Polished Release |
| UI Language | English |

### 1.1. Existing Project

This project is an upgrade of the existing Christmas Snow Globe application (V1), not a new greenfield project.

V1 already provides a 3D Christmas Snow Globe experience and supports mobile devices. However, the current world is relatively small and does not provide an immersive, ground-level exploration experience.

V2 aims to significantly expand and improve the existing experience.

### 1.2. Product Vision

Create a magical, interactive Christmas village inside a 3D snow globe.

Users should be able to admire the miniature village from the outside, rotate the globe, zoom in, interact with objects, and seamlessly enter the village to explore it from a ground-level perspective.

The experience should feel like stepping into a miniature Christmas world.

The product is not intended to be a traditional game. It should prioritize relaxation, visual beauty, curiosity, discovery, and the atmosphere of Christmas.

### 1.3. Core Experience Principles

- Cozy and relaxing.
- Magical but visually consistent.
- Interactive without being overwhelming.
- Immersive without complex controls.
- Beautiful from both distant and close-up perspectives.
- Easy to explore without mandatory tutorials.
- Free from gameplay pressure, scores, quests, timers, and collection objectives.

---

## 2\. Development Authority

### 2.1. Autonomous Technical Decisions

Codex has full authority over technical implementation decisions.

Before implementation, Codex must inspect and understand the existing repository, source code, architecture, dependencies, assets, documentation, and existing functionality.

Codex may independently decide to:

- Reuse existing implementations.
- Extend existing components.
- Refactor existing architecture.
- Replace unsuitable implementations.
- Rebuild individual modules.
- Introduce or replace libraries.
- Change rendering techniques.
- Restructure the project.
- Rebuild larger portions of the application when justified.

There is no mandatory requirement to preserve the existing technical architecture.

However, existing functionality and assets should be reused when they remain suitable for the V2 product requirements.

### 2.2. Product Requirements vs. Technical Implementation

This specification primarily defines WHAT the product must achieve, not HOW it must be implemented.

Codex is responsible for selecting appropriate technical solutions.

All technical details that are not explicitly specified may be determined autonomously by Codex, provided that the final implementation satisfies the product requirements.

### 2.3. AI-driven Development

The entire implementation should be achievable through AI-assisted development.

The product owner should not be required to manually write source code or manually create 3D models.

Codex may select suitable procedural modeling techniques, asset generation workflows, development tools, and testing tools.

Additional tools or dependencies may be introduced when technically justified.

Runtime AI-generated content, AI conversations, and OpenAI API calls are not required for the end-user experience.

### 2.4. Development Quality

The implementation should prioritize:

- Maintainability.
- Modular architecture.
- Visual consistency.
- Extensibility.
- Performance.
- Reliability.
- Ease of future AI-assisted development.

---

## 3\. Target Platform

### 3.1. Desktop-first

V2 must prioritize desktop browsers.

The primary input methods are:

- Mouse.
- Mouse scroll wheel.
- Keyboard where appropriate.

Desktop interaction, camera controls, rendering quality, and UI layout must be optimized first.

### 3.2. Mobile Support

Mobile support for the new V2 experience is outside the current release scope.

Although V1 already supports mobile devices, Codex is not required to implement or optimize the new V2 features for mobile.

Existing mobile functionality may be preserved where practical, but it must not constrain the desktop implementation.

Future mobile support should remain possible.

---

## 4\. World Design

### 4.1. World Concept

The world is a predefined 3D Christmas village contained inside a snow globe.

Users do not generate, build, customize, or design the village.

The world must exist when the application is loaded.

Users interact with the existing world through exploration and object interactions.

### 4.2. World Scale

The village should follow the Medium Village scale.

Target characteristics:

- Approximately 12–20 residential houses.
- Multiple groups of buildings.
- Clearly defined streets and walking paths.
- A spacious central plaza.
- A winter park.
- Decorative environmental objects.
- Sufficient open space between objects.

Compared with V1, individual objects should appear significantly smaller relative to the overall snow globe.

The snow globe should feel like it contains an entire miniature village rather than a small collection of oversized decorative objects.

Codex may increase the globe dimensions, reduce relative object sizes, restructure the terrain, or combine these approaches.

Exact dimensions and proportions are technical and artistic decisions delegated to Codex.

### 4.3. Spatial Experience

The world must support two complementary perceptions.

**Outside Perspective**

The user sees a miniature Christmas village contained inside a snow globe.

**Inside Perspective**

The user feels like a miniature visitor standing within a full-sized Christmas village.

Both perspectives must represent the same consistent world.

### 4.4. World Layout

The village must follow a Symmetrical Layout.

Requirements:

- Balanced overall composition.
- Organized streets.
- Clear spatial relationships between districts.
- Central Plaza as the primary visual anchor.
- Sufficient spacing between buildings.
- Connected walking routes.
- Visually interesting perspectives around the globe.

Symmetry should primarily apply to the overall composition.

Individual buildings may vary in size, color, shape, orientation, and decoration to avoid excessive repetition.

### 4.5. Terrain

Use Flat Terrain.

Requirements:

- Consistent ground elevation.
- Snow-covered surfaces.
- Clear separation between buildings, roads, and landscape elements.
- Stable and predictable ground-level camera movement.

Large hills, mountains, and complex elevation changes are not required.

### 4.6. Streets and Walking Paths

Use Simplified Paths.

Characteristics:

- Smooth surfaces.
- Soft beige or light gray colors.
- Rounded edges where appropriate.
- Snow-covered surroundings.
- No requirement for detailed cobblestone geometry.

Paths should connect all active districts and support the immersive navigation system.

---

## 5\. Village Districts

V2 contains three primary districts.

| District | Purpose |
| --- | --- |
| Central Plaza | Main visual landmark and default immersive entry |
| Residential | Neighborhood exploration |
| Winter Park | Relaxing winter scenery and environmental interactions |

The world should remain visually complete even though additional districts are planned for future versions.

### 5.1. Central Plaza

#### Design Direction

Minimal Plaza.

#### Required Elements

- One large central Christmas tree.
- Spacious circular or balanced plaza.
- Decorative Christmas lighting.
- Street lamps.
- Benches.
- Snow-covered surroundings.
- Paths connecting the other districts.

The central Christmas tree must be the primary visual landmark of the village.

The plaza should remain spacious and uncluttered.

Excessive decorative objects should be avoided.

#### Experience

Central Plaza should feel like the heart of the village.

It is the default location when users enter Immersive View without selecting a specific district.

### 5.2. Residential

#### Design Direction

Residential Streets combined with Residential Clusters.

#### Required Elements

- Approximately 12–20 residential houses across the village.
- Multiple clusters of houses.
- Organized residential streets.
- Small gardens and open spaces.
- Snow-covered roofs.
- Warm illuminated windows.
- Chimneys.
- Street lamps.
- Decorative pine trees.
- Exterior Christmas decorations.

#### Architectural Style

European Cottage.

Characteristics:

- Sloped roofs.
- Rounded and softened geometry.
- Snow-covered rooftops.
- Warm windows.
- Small doors.
- Chimneys.
- Simplified European-inspired architecture.

Buildings should share a coherent visual identity while maintaining sufficient variation.

Repeated assets are acceptable, but the residential district should not look like identical houses copied into a grid.

### 5.3. Winter Park

#### Design Direction

Frozen Lake with Snowmen.

#### Required Elements

- A frozen lake as the central feature.
- Snowmen near the lake or walking paths.
- Snow-covered pine trees.
- Walking paths.
- Benches.
- Street lamps.
- Open snowy spaces.

Winter Park should provide a quieter and more peaceful atmosphere compared with Central Plaza and Residential.

The frozen lake should use a stylized appearance consistent with Simplified Clay Style.

Realistic ice physics, ice skating systems, and detailed water simulation are not required.

---

## 6\. Visual Design

### 6.1. Art Style

Use Simplified Clay Style throughout the 3D world.

Visual characteristics:

- Soft and rounded geometry.
- Smooth surfaces.
- Matte clay-like materials.
- Simplified shapes.
- Soft edges.
- Thick and rounded snow layers.
- Charming miniature proportions.
- Consistent visual language.
- Limited photorealistic details.

Avoid:

- Sharp low-poly aesthetics.
- Highly realistic materials.
- Excessive surface details.
- Inconsistent asset styles.
- Visually noisy textures.
- Unnecessary geometric complexity.

### 6.2. Color Palette

Use a Soft Pastel palette.

Suggested color directions:

- Dusty pink.
- Sage green.
- Powder blue.
- Warm beige.
- Cream.
- Soft white.
- Midnight blue.
- Warm golden light.

Reference colors:

| Color | Reference HEX |
| --- | --- |
| Dusty Pink | #D7A1A5 |
| Sage Green | #A4BBA5 |
| Powder Blue | #A5BED8 |
| Warm Beige | #E6CBB4 |
| Soft White | #F4F1EB |
| Midnight Blue | #25344B |

These values are visual references rather than mandatory exact colors.

Codex may adjust the palette to achieve better visual harmony, lighting balance, and contrast.

### 6.3. Time of Day

The world must remain in a permanent Nighttime setting.

There is no day-night cycle.

There are no user-selectable daytime or sunset modes.

The atmosphere should represent a peaceful and magical Christmas night.

### 6.4. Lighting

Use Balanced Lighting.

Combine:

- Soft blue moonlight.
- Gentle environmental illumination.
- Warm golden window lights.
- Warm street lamps.
- Christmas tree lighting.
- Subtle magical highlights.

The world should remain sufficiently illuminated to clearly observe buildings and decorative objects.

Avoid overly dark environments that hide details.

Avoid excessive bloom, harsh reflections, or overly saturated lighting.

### 6.5. Level of Detail

Use Enhanced Detail for V2.

Objects and locations that users can observe closely through Immersive View should receive additional visual detail.

Examples:

- Window frames.
- Door handles.
- Christmas wreaths.
- Roof snow layers.
- Lamp details.
- Snowman accessories.
- Tree decorations.
- Garden decorations.

The additional detail must remain consistent with Simplified Clay Style.

Objects that are rarely viewed closely do not require the same level of detail.

High Detail across the entire world is reserved for future releases.

### 6.6. Building Interiors

Use Exterior Only exploration.

Users may observe and interact with the exterior of buildings.

Building interiors, indoor navigation, and entering houses are outside the V2 scope.

---

## 7\. Snow Globe Design

### 7.1. Glass Shell

Use Stylized Glass.

Characteristics:

- Transparent appearance.
- Subtle rim highlights.
- Limited reflections.
- Minimal visual distortion.
- Clear visibility of the village.

The glass shell must not obscure small buildings or interfere with exploration.

### 7.2. Glass Visibility by Camera Mode

| Camera Mode | Glass Behavior |
| --- | --- |
| Globe View | Fully visible |
| Village View | Fades or becomes unobtrusive |
| Immersive View | Hidden |
| Returning to Globe View | Smoothly becomes visible again |

Transitions must avoid visually distracting clipping or glass obstruction.

### 7.3. Globe Base

Use Clay Base.

Characteristics:

- Simple cylindrical or rounded shape.
- Soft rounded edges.
- Matte material.
- Pastel colors.
- Consistent with the village art style.

The base should visually support the snow globe without distracting from the village.

### 7.4. External Environment

Use Magical Space.

Characteristics:

- Midnight-blue surroundings.
- Subtle floating particles.
- Soft atmospheric effects.
- Minimal visual distractions.

The snow globe should remain the primary focus.

A fully modeled external room is not required.

### 7.5. Immersive World Boundary

Use a combination of Magical Horizon and Natural Boundary.

When viewed from inside the village:

- Snow-covered pine trees should partially conceal the terrain boundary.
- The distant environment should display a magical nighttime atmosphere.
- Floating particles may remain visible.
- The physical edge of the miniature terrain should not be prominently exposed.

The user should feel immersed in a small Christmas world rather than standing on a display platform.

---

## 8\. Camera System

The application must support three camera modes.

### 8.1. Globe View

The default camera mode.

#### Purpose

Observe the complete snow globe from the outside.

#### Capabilities

- Rotate around the snow globe through 360 degrees.
- Zoom in.
- Zoom out.
- Observe the overall village.
- Interact with visible interactive objects.
- Shake the snow globe.
- Enter Village View.
- Enter Immersive View.
- Select a district to enter.
- Reset the camera.

The complete globe and its base should be visible at the default camera position.

### 8.2. Village View

#### Purpose

Observe the village from a closer elevated perspective.

#### Capabilities

- Observe buildings and districts from above.
- Rotate the viewing angle.
- Zoom in and out.
- Navigate the camera between different parts of the village.
- Interact with visible objects.
- Select immersive entry locations.
- Return to Globe View.

The glass shell should not obstruct the experience.

Village View should provide a useful intermediate perspective between Globe View and Immersive View.

### 8.3. Immersive View

#### Purpose

Allow users to experience the village from a ground-level perspective.

The user should feel like a miniature visitor standing inside the village.

#### Capabilities

- Ground-level, eye-height perspective.
- Look around through 360 degrees horizontally.
- Observe nearby buildings and objects.
- Interact directly with objects.
- Move between predefined viewpoints.
- Exit to Globe View.

Free-roaming character movement is not required.

### 8.4. Camera Controls

| Input | Globe View | Village View | Immersive View |
| --- | --- | --- | --- |
| Mouse Drag | Rotate | Rotate | Look Around |
| Mouse Scroll | Zoom | Zoom | No zoom required |
| Object Click | Interact | Interact | Interact when stationary |
| Navigation Point Click | Not applicable | Not applicable | Camera Walking |

Controls should feel smooth, responsive, predictable, and natural.

Codex may introduce additional keyboard controls where appropriate.

---

## 9\. Immersive Navigation

### 9.1. Fixed Viewpoints

Immersive View must use Fixed Viewpoints.

Users move between predefined locations instead of freely walking anywhere.

Each viewpoint should:

- Provide a meaningful perspective.
- Allow users to look around.
- Provide visibility of nearby objects.
- Support interaction with nearby visible objects.
- Connect logically to neighboring viewpoints.

The number, exact locations, and distribution of viewpoints are delegated to Codex.

All three districts must be explorable.

### 9.2. Camera Walking

Movement between viewpoints must use Camera Walking.

When the user selects a connected viewpoint, the camera should smoothly travel along an appropriate walking route.

The experience should simulate walking through the village.

Requirements:

- Smooth camera movement.
- Comfortable movement speed.
- Stable eye-height perspective.
- No unnecessary camera shake.
- No excessive head bobbing.
- No clipping through buildings or environmental objects.
- No unintended teleportation during normal navigation.

### 9.3. Connected Navigation

Users may only navigate to connected neighboring viewpoints.

There is no Fast Travel system within Immersive View.

Users discover the village by gradually moving through connected viewpoints.

All active districts must be reachable through the navigation network.

### 9.4. Navigation Points

Navigation Points must be used to indicate available movement destinations.

Characteristics:

- Small visual markers on walking paths.
- Subtle appearance.
- Semi-transparent.
- Slightly more visible when hovered.
- Minimal obstruction of the environment.

Navigation Points are intended only for movement.

They must not be confused with object interaction indicators.

### 9.5. Free Look During Walking

Users must be able to freely look around while Camera Walking is active.

Camera orientation must not be permanently locked to the movement direction.

The user should be able to observe buildings, trees, and other objects while moving.

Users cannot manually stop halfway between viewpoints.

### 9.6. Stationary Interaction

Object interaction must be disabled while Camera Walking is active.

During movement, users may look around but cannot activate object interactions.

Object interaction must become available again once the destination viewpoint is reached.

Navigation must not allow overlapping walking commands that create conflicting movement states.

---

## 10\. Camera Transitions

### 10.1. Seamless Transition

Transitions between camera modes must feel continuous and natural.

Entering the village should create the illusion that the user is shrinking and moving inside the snow globe.

Requirements:

- Smooth camera movement.
- Gradual perspective changes.
- Consistent world positioning.
- Appropriate glass-shell fading.
- No unnecessary loading screens.
- No abrupt camera jumps.
- No visually distracting clipping.

### 10.2. Default Immersive Entry

When users select the main Enter Village action, they must enter Immersive View at Central Plaza.

The initial perspective should provide a clear and attractive view of the central Christmas tree.

### 10.3. Selected District Entry

Users must also be able to enter Immersive View directly at:

- Central Plaza.
- Residential.
- Winter Park.

Each district should have an appropriate entry viewpoint.

### 10.4. Exit Immersive View

An Exit control must always remain visible and accessible during Immersive View, including during Camera Walking.

Activating Exit must return the user to Globe View through a seamless transition.

The glass shell must smoothly reappear.

Existing object states must be preserved.

### 10.5. Reset Camera

Reset View restores the default Globe View camera position.

Reset View must not reset object states or user settings.

There is no separate Reset World functionality.

---

## 11\. Exploration and Interaction

### 11.1. Experience Model

The experience combines:

- Ambient Exploration.
- Interactive Discovery.
- Ambient Interaction.
- Object Interaction.

Users should be able to enjoy the world without interacting with anything.

Interactions should provide small moments of delight and discovery.

### 11.2. Natural Interaction

Use Natural Interaction.

Requirements:

- Users interact directly with visible 3D objects.
- No permanent object interaction markers.
- No floating interaction icons.
- No mandatory object highlighting.
- No collectible indicators.
- No intrusive interaction prompts.

Users should discover interactive objects naturally.

Minimal control hints may exist within the UI, but interactive objects should not be explicitly marked.

Navigation Points are an exception because they are movement controls rather than object interaction indicators.

### 11.3. Interactive Objects

The initial interaction set should include:

| Object | Expected Interaction |
| --- | --- |
| Central Christmas Tree | Change decorative lighting behavior |
| Street Lamp | Toggle illumination |
| Residential House / Window | Toggle window illumination |
| Chimney | Trigger an additional smoke effect |
| Snowman | Perform a short playful animation |
| Frozen Lake | Trigger a sparkling or icy shimmer effect |

Codex may refine the exact animation, visual response, and interaction implementation while preserving the intended experience.

Additional small interactions may be included when they improve the experience without significantly expanding the release scope.

### 11.4. Interaction Availability

Object interactions must be available in:

- Globe View.
- Village View.
- Immersive View.

Interactions are temporarily disabled during Camera Walking.

Codex must ensure that mouse dragging, camera rotation, zooming, navigation selection, and object clicking do not unintentionally trigger conflicting actions.

### 11.5. Interaction Feedback

Interactive objects should provide clear feedback when activated.

Feedback may include:

- Visual changes.
- Lighting changes.
- Short animations.
- Particle effects.
- Sound effects.

Feedback should feel immediate, satisfying, subtle, and consistent with the Cozy Exploration experience.

### 11.6. No Gameplay Pressure

Do not introduce:

- Scores.
- Quests.
- Progress bars.
- Timers.
- Achievements.
- Collectible systems.
- Mandatory objectives.
- Rewards required to unlock areas.

The village is an open exploration experience.

---

## 12\. World State Management

### 12.1. Hybrid State

Use Hybrid State behavior.

Some interactions maintain their resulting state throughout the current session.

Other interactions produce temporary effects.

| Object | State Behavior |
| --- | --- |
| Christmas Tree Lighting | Session-persistent |
| Street Lamp | Session-persistent |
| House Window Lighting | Session-persistent |
| Chimney Interaction | Temporary |
| Snowman Animation | Temporary |
| Frozen Lake Effect | Temporary |

Temporary effects should return naturally to their baseline state.

For example, a chimney interaction may briefly enhance its normal idle smoke effect.

### 12.2. Camera Independence

Object states must remain consistent when switching between camera modes.

Entering or exiting Immersive View must not reset the village.

Reset View must not reset object states.

### 12.3. No Persistence Between Sessions

The application must not retain world state or user preferences between sessions.

Reloading the application restores:

- Default camera mode.
- Default camera position.
- Default object states.
- Default audio settings.
- Default graphics settings.

No database, user account, saved progress, or persistent preference storage is required.

---

## 13\. Environmental Effects and Animation

### 13.1. Interactive Snowfall

The world must support three snowfall behaviors.

**Normal Snowfall**

- Gentle and continuous snowfall.
- Low visual obstruction.
- Relaxing movement.

**Shake Snowfall**

- Activated when the user shakes the snow globe.
- Snow particles temporarily swirl with increased intensity.
- Creates the recognizable experience of shaking a physical snow globe.

**Settling Snowfall**

- Snow particles gradually settle.
- Returns naturally to the normal snowfall state.

The Shake functionality must only be available in Globe View.

Snow effects should remain visually appealing without hiding the village.

### 13.2. Living Village

The village must feel alive even without user interaction.

Required idle animations include:

- Gentle snowfall.
- Christmas tree light animations.
- Chimney smoke.
- Subtle pine tree movement.
- Subtle illumination variation in enabled windows.
- Magical environmental particles.

Animations should be soft, slow, and natural.

Avoid excessive synchronized movement that makes the world appear mechanical.

Idle animations must respect object interaction states.

For example, a manually disabled window must remain off.

### 13.3. Character Animation

Snowmen may perform short animations when interacted with.

Autonomous moving NPCs, crowds, walking characters, and complex character AI are outside the current scope.

---

## 14\. Audio Design

### 14.1. Background Music

Provide soft Christmas background music.

Characteristics:

- Relaxing.
- Warm.
- Festive.
- Non-intrusive.
- Suitable for repeated listening.
- Smooth looping.

Background music should remain continuous when switching between camera modes.

The implementation must respect browser autoplay restrictions.

If autoplay is blocked, music may begin after an appropriate user interaction.

### 14.2. Interaction Sound Effects

Interactive objects must provide appropriate sound effects.

Examples:

| Object | Sound Direction |
| --- | --- |
| Christmas Tree | Magical chime |
| Street Lamp | Soft click or light activation |
| House Window | Gentle activation sound |
| Chimney | Soft puff |
| Snowman | Playful soft sound |
| Frozen Lake | Icy shimmer |

Sound effects should be short and visually synchronized with their interactions.

### 14.3. Varied SFX

Each interaction type should have multiple subtle sound variations where appropriate.

Repeated interactions should not always produce exactly the same audio response.

Sound variations may be implemented through alternative assets, pitch variations, or other suitable techniques.

The implementation method is delegated to Codex.

### 14.4. Audio Scope

V2 requires:

- Background Music.
- Interaction SFX.
- Audio controls.

V2 does not require:

- Dedicated continuous environmental audio layers.
- Footstep sounds.
- Wind simulation.
- Spatial Audio.
- Voice acting.

Music and audio assets must be original or appropriately licensed for use in the application.

---

## 15\. User Interface

### 15.1. UI Evolution

Use Evolve UI rather than a complete visual redesign.

Preserve the existing product identity where suitable, including:

- Typography.
- Color identity.
- Icon style.
- Christmas branding.
- Overall visual personality.

The existing layout may be reorganized to better support desktop exploration and the new camera modes.

### 15.2. UI Design Principles

Combine Minimal UI and Immersive UI.

Requirements:

- Minimal visual obstruction.
- Clear controls.
- Consistent styling.
- Subtle transitions.
- Appropriate spacing.
- Strong readability.
- Desktop-oriented layout.
- Maximum visual focus on the 3D world.

The interface should support the experience rather than compete with the environment.

### 15.3. Essential Controls

The interface must provide access to the following functionality:

| Control | Purpose |
| --- | --- |
| Globe View | Observe the complete snow globe |
| Village View | Observe the village from above |
| Enter Village | Enter the default immersive location |
| District Selection | Enter a specific district |
| Exit | Return from Immersive View to Globe View |
| Shake | Trigger interactive snowfall |
| Reset View | Restore the default camera |
| Sound | Control audio |
| Fullscreen | Enter or exit fullscreen |
| Graphics Quality | Select Low, Medium, or High |

The exact labels, layout, grouping, and presentation may be refined by Codex.

Not every control needs to be visible simultaneously.

Controls should be contextually appropriate for the current camera mode.

### 15.4. Immersive UI

During Immersive View:

- Non-essential UI elements should automatically hide or become unobtrusive.
- The world should occupy most of the available screen.
- Navigation Points should remain available where appropriate.
- The Exit control must always remain visible.

### 15.5. Minimal Hints

Provide short and non-intrusive control hints.

Example hints:

- Drag to rotate.
- Scroll to zoom.
- Drag to look around.
- Click to move.
- Click objects to interact.

Hints should adapt to the current camera mode.

Do not introduce mandatory onboarding tutorials, multi-step walkthroughs, or blocking instructional popups.

### 15.6. Entry Experience

Use Direct Entry.

When users open the application:

- The snow globe should appear as soon as the world is ready.
- The default camera mode must be Globe View.
- Users should be able to interact without completing onboarding.

Do not introduce:

- Welcome screens.
- Mandatory Enter Experience screens.
- Cinematic introduction sequences.
- Unnecessary startup delays.

A minimal loading indicator is acceptable when required for actual asset loading.

### 15.7. Language

All user-facing interface content must be in English.

Multilingual functionality and language selection are not required.

---

## 16\. Graphics Quality and Performance

### 16.1. Performance Direction

Use Balanced Performance.

The application should balance:

- Visual quality.
- Rendering performance.
- Animation smoothness.
- Camera responsiveness.
- Resource efficiency.

Avoid sacrificing the visual identity merely to maximize frame rate.

Also avoid expensive visual effects that significantly reduce usability.

### 16.2. Performance Target

Target approximately 60 FPS on reasonably capable desktop hardware under typical conditions.

This is a performance objective rather than a guarantee across all hardware configurations.

Camera Walking and camera transitions should receive particular attention because unstable frame rates may negatively affect immersion.

Codex should measure performance and document the actual testing environment and results.

### 16.3. Graphics Quality Presets

Provide three manually selectable graphics quality levels.

| Preset | Purpose |
| --- | --- |
| Low | Prioritize performance |
| Medium | Balanced visual quality and performance |
| High | Prioritize visual quality |

The default graphics quality must be Medium.

Graphics quality must not automatically change during exploration.

The user may manually change the quality level.

The exact differences between quality levels are delegated to Codex.

Potential adjustable characteristics include:

- Shadow quality.
- Rendering resolution.
- Particle density.
- Lighting quality.
- Reflection quality.
- Post-processing.
- Geometry detail.
- Decorative environmental effects.

All core interactions and navigation capabilities must remain functional at every quality level.

### 16.4. Optimization

Codex is responsible for selecting suitable optimization techniques.

Optimization should consider:

- Reusable assets.
- Geometry efficiency.
- Material efficiency.
- Lighting efficiency.
- Animation efficiency.
- Particle rendering.
- Memory management.
- Loading performance.
- Rendering overhead.

The chosen implementation should remain maintainable and extensible.

---

## 17\. Architecture and Extensibility

### 17.1. Modular Architecture

The project must follow a maintainable modular architecture.

Logical responsibilities should be clearly separated where appropriate.

Potential modules include:

- World and scene management.
- Snow Globe.
- Terrain.
- Districts.
- Buildings.
- Environmental objects.
- Camera system.
- Immersive navigation.
- Interaction system.
- World state.
- Lighting.
- Animation.
- Particle effects.
- Audio.
- UI.
- Graphics quality.
- Performance management.

These are conceptual responsibilities, not mandatory folder names or class structures.

Codex has full authority to determine the actual architecture.

### 17.2. Future Expansion

The architecture should make future additions practical without requiring an unnecessary rewrite of the entire application.

Potential future additions include:

- Christmas Market.
- Gift Workshop.
- Additional residential clusters.
- Additional objects.
- Additional viewpoints.
- More interactions.
- More detailed assets.
- Mobile support.

Future expansion areas should not make the current world appear unfinished.

### 17.3. Architecture Scope

A dedicated World Editor is not required.

A specialized configuration-driven world-building system is not required.

Codex may use configuration files or data-driven techniques internally where appropriate.

Do not introduce unnecessary infrastructure solely for hypothetical future requirements.

---

## 18\. Out of Scope

The following features are excluded from V2:

- Mobile optimization for new features.
- User-generated villages.
- Runtime AI-generated worlds.
- AI chatbots.
- User accounts.
- Backend persistence.
- Saved exploration progress.
- Persistent user preferences.
- Multiplayer.
- Free-roaming character movement.
- Fast Travel inside Immersive View.
- Building interiors.
- Autonomous moving NPCs.
- Quest systems.
- Score systems.
- Collectible systems.
- Day-night cycles.
- Realistic fluid simulation.
- Complex ice physics.
- Spatial Audio.
- World Editor.
- Multilingual support.
- Christmas Market.
- Gift Workshop.
- High Detail across the entire village.

These features must not be implemented at the expense of completing the agreed V2 experience.

---

## 19\. Release Quality

### 19.1. Polished Release

V2 must be delivered as a Polished Release.

The result should feel like a complete interactive experience that is suitable for sharing with other users.

It must not feel like an unfinished technical prototype.

### 19.2. Visual Quality

The application should demonstrate:

- Coherent art direction.
- Consistent materials.
- Attractive world composition.
- Balanced nighttime lighting.
- Appropriate object scale.
- Sufficient visual detail.
- Smooth environmental animations.
- Visually pleasing camera perspectives.

### 19.3. Interaction Quality

Interactions should be:

- Responsive.
- Predictable.
- Satisfying.
- Visually consistent.
- Accompanied by appropriate feedback.

Users should not experience accidental object activation during camera manipulation.

### 19.4. Camera Quality

Camera behavior should be:

- Smooth.
- Stable.
- Comfortable.
- Intuitive.
- Free from unintended clipping.
- Free from unexpected jumps.
- Consistent across camera modes.

Entering the village should be one of the signature experiences of the product.

### 19.5. Audio Quality

Audio should be:

- Balanced.
- Non-intrusive.
- Consistent with the visual experience.
- Free from abrupt transitions.
- Free from excessive overlapping sound effects.

### 19.6. Reliability

The application should avoid:

- Broken interaction states.
- Stuck camera transitions.
- Unreachable viewpoints.
- Conflicting navigation actions.
- Incorrect object state resets.
- Missing controls.
- Unhandled runtime errors.
- Significant resource leaks during normal use.

---

## 20\. Acceptance Criteria

### 20.1. World and Visual Design

- [ ] The existing Christmas Snow Globe project has been successfully upgraded.
- [ ] The world presents a Medium Village scale.
- [ ] Individual objects appear smaller relative to the overall globe than in V1.
- [ ] The village contains approximately 12–20 residential houses.
- [ ] Buildings are organized into streets and clusters.
- [ ] Central Plaza is complete.
- [ ] Residential is complete.
- [ ] Winter Park is complete.
- [ ] The central Christmas tree is the primary visual landmark.
- [ ] The world follows a symmetrical overall layout.
- [ ] Terrain is flat.
- [ ] Walking paths use simplified surfaces.
- [ ] Buildings follow the European Cottage style.
- [ ] The world follows Simplified Clay Style.
- [ ] The world uses a Soft Pastel color palette.
- [ ] Nighttime lighting is balanced and visually attractive.
- [ ] Nearby immersive objects receive sufficient additional detail.
- [ ] The globe uses Stylized Glass and a Clay Base.
- [ ] The external environment follows Magical Space.
- [ ] Immersive boundaries are visually concealed where practical.

### 20.2. Camera and Navigation

- [ ] Globe View is functional.
- [ ] Village View is functional.
- [ ] Immersive View is functional.
- [ ] Globe View supports 360-degree rotation and zoom.
- [ ] Village View supports close elevated exploration.
- [ ] Immersive View supports ground-level observation.
- [ ] Camera transitions are seamless.
- [ ] The glass shell behaves correctly across camera modes.
- [ ] Default immersive entry leads to Central Plaza.
- [ ] Direct entry into each district is supported.
- [ ] Fixed Viewpoints are implemented.
- [ ] All three districts are connected through immersive navigation.
- [ ] Navigation Points are subtle and functional.
- [ ] Camera Walking follows appropriate routes.
- [ ] Users can freely look around during Camera Walking.
- [ ] Users cannot stop halfway between viewpoints.
- [ ] Object interactions are disabled during Camera Walking.
- [ ] Object interactions are restored when walking is complete.
- [ ] Exit is always accessible during Immersive View.
- [ ] Exit returns users to Globe View.
- [ ] Reset View restores the default camera without resetting the world.

### 20.3. Interaction and Animation

- [ ] Natural Interaction is implemented.
- [ ] Object interactions work in all three camera modes when available.
- [ ] Christmas tree interaction works.
- [ ] Street lamp interaction works.
- [ ] House window interaction works.
- [ ] Chimney interaction works.
- [ ] Snowman interaction works.
- [ ] Frozen lake interaction works.
- [ ] Session-persistent object states are preserved across camera transitions.
- [ ] Temporary effects return to their baseline states.
- [ ] Gentle snowfall is continuously available.
- [ ] Shake functionality works in Globe View.
- [ ] Snow naturally settles after shaking.
- [ ] The world includes Living Village idle animations.
- [ ] Idle animations respect user-controlled object states.
- [ ] Reloading restores the default world state.

### 20.4. Audio

- [ ] Background music is available.
- [ ] Background music loops smoothly.
- [ ] Background music remains consistent across camera modes.
- [ ] Interactive objects provide sound effects.
- [ ] Appropriate SFX variations are implemented.
- [ ] Audio controls work correctly.
- [ ] Browser autoplay restrictions are handled.
- [ ] Audio assets are original or appropriately licensed.
- [ ] Audio does not overwhelm the experience.

### 20.5. UI and User Experience

- [ ] The existing product identity is preserved where suitable.
- [ ] The UI is optimized for desktop.
- [ ] The UI prioritizes visibility of the 3D world.
- [ ] Minimal UI is implemented.
- [ ] Immersive UI is implemented.
- [ ] Essential controls are accessible.
- [ ] Minimal contextual hints are available.
- [ ] The application follows Direct Entry.
- [ ] No mandatory tutorial is present.
- [ ] No permanent object interaction markers are present.
- [ ] Fullscreen functionality works.
- [ ] All UI content is in English.

### 20.6. Performance and Technical Quality

- [ ] Low, Medium, and High graphics presets are available.
- [ ] Medium is the default graphics preset.
- [ ] Graphics quality can be changed manually.
- [ ] Graphics quality does not change automatically.
- [ ] Core functionality works at every graphics quality level.
- [ ] Desktop performance has been measured.
- [ ] Camera transitions and walking are sufficiently smooth on the tested hardware.
- [ ] No significant runtime errors occur during normal exploration.
- [ ] The implementation follows a maintainable modular architecture.
- [ ] The architecture supports future expansion.
- [ ] No world state or user preferences persist across sessions.
- [ ] Production build succeeds.
- [ ] The result meets the Polished Release quality target.

---

## 21\. Instructions for Codex

Treat this document as the authoritative product specification for the Christmas Snow Globe V2 upgrade.

### 21.1. Repository Assessment

Start by examining the existing project.

Identify:

- Current application structure.
- Current rendering implementation.
- Existing camera behavior.
- Existing world assets.
- Existing interactions.
- Existing UI.
- Existing audio functionality.
- Existing mobile support.
- Existing dependencies.
- Existing technical limitations.

Compare the current implementation with this V2 specification.

Do not assume that the existing architecture must be preserved.

### 21.2. Implementation Planning

Independently determine:

- Which existing components should be retained.
- Which components should be extended.
- Which components should be refactored.
- Which components should be replaced.
- Which new systems are required.
- Which tools and dependencies are appropriate.
- The most effective implementation order.
- The appropriate testing and verification strategy.

The implementation plan must prioritize the final product experience rather than unnecessary technical complexity.

### 21.3. Execution

Implement the V2 requirements directly within the existing project.

Do not limit the work to producing recommendations, example code, or an implementation plan.

Proceed with technical decisions autonomously when sufficient information is available.

Use the existing implementation as a starting point, not as a technical constraint.

Make reasonable decisions for unspecified implementation details.

Do not request product-owner approval for routine technical decisions.

Only request clarification when a genuine blocker or a material product-level conflict prevents meaningful progress.

### 21.4. Testing and Visual Verification

Test the application throughout development.

Verify:

- Functional correctness.
- Camera behavior.
- Navigation.
- Object interactions.
- State management.
- Audio.
- Graphics quality.
- UI behavior.
- Desktop layout.
- Rendering performance.
- Visual consistency.

Use browser-based testing, screenshots, visual inspection, and appropriate automated tests when available.

Evaluate the actual rendered experience rather than relying exclusively on source code correctness.

Fix identifiable issues before considering the implementation complete.

### 21.5. Final Delivery

Deliver a working V2 application that satisfies this specification.

Provide an implementation summary containing:

- Major changes.
- Architectural decisions.
- Reused components.
- Refactored or replaced components.
- New functionality.
- Dependencies introduced or removed.
- Testing results.
- Performance measurements.
- Known limitations.
- Remaining issues.
- Instructions for running and building the application.

Report any acceptance criteria that could not be satisfied and explain the reasons.

Do not claim that unverified requirements have been completed.

---

## 22\. Final Product Statement

Christmas Snow Globe V2 should deliver a polished, magical, and interactive miniature Christmas village that users can admire from the outside and seamlessly enter to explore from within.

The combination of Simplified Clay Style, Soft Pastel colors, warm nighttime lighting, interactive snowfall, a living village, natural object interactions, relaxing music, and immersive camera movement should create a memorable Christmas experience.

The final product should feel like a small, peaceful Christmas world waiting to be discovered.

The product requirements are defined by this specification.

All technical implementation decisions are delegated to Codex.