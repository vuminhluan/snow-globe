# Christmas 2027 – Product Specification

## 1. Product Overview

- **Project Name:** Christmas 2027
- **Working Title:** AI Christmas Snow Globe
- **Platform:** Web Application
- **Theme:** Christmas Village
- **Experience:** Relaxing + Discovery
- **Development Approach:** AI-driven development using OpenAI Codex.
- **Source Code Repository:** GitHub
- **Hosting Platform:** ChatGPT Sites

An interactive 3D Christmas snow globe containing a predefined miniature Christmas village. Users can rotate, zoom, observe, discover hidden details, and interact with objects inside the globe.

The experience should evoke warmth, relaxation, curiosity, and Christmas magic.

AI is used throughout the development process rather than as a runtime product feature.

## 2. Design Principles

- Simplicity over complexity.
- Less UI, more experience.
- Create a relaxing and immersive atmosphere.
- Encourage curiosity and discovery.
- Prioritize visual quality within a manageable scope.
- Avoid competitive gameplay, mandatory missions, scores, and time limits.
- Keep the experience intuitive and accessible.
- Minimize unnecessary technical complexity.

## 3. Art Direction

### 3.1. Visual Style

**3D – Simplified Clay Style**

- Soft, rounded geometric shapes.
- Smooth, matte, clay-like materials.
- Soft and harmonious color palette.
- Thick, fluffy snow.
- Warm golden lighting.
- Soft shadows.
- Minimal textures and unnecessary details.
- Consistent visual style across all objects.

### 3.2. External Environment

**Magical Space**

- Dark navy-blue background.
- Subtle floating snow particles.
- Magical glowing particles.
- Soft ambient lighting.
- The snow globe is the primary visual focus.
- No distracting background objects.

### 3.3. Snow Globe

- Transparent spherical glass enclosure.
- Decorative base.
- Miniature snow-covered landscape.
- Gentle snowfall inside the globe.
- Subtle glass reflections.
- Clear visibility of the objects inside.

## 4. World Design

### 4.1. World Concept

A small, predefined Christmas village built around a central Christmas tree.

The world is fully constructed during development. Users do not generate, customize, or construct the world.

### 4.2. Layout

**Central Square**

The Christmas tree acts as the main visual anchor, surrounded by a small cottage and a snowman.

The composition should remain visually appealing from different viewing angles.

### 4.3. Main Objects

| Object | Description |
|---|---|
| Christmas Tree | A large decorated Christmas tree at the center of the village. |
| Christmas Cottage | A small, cozy, snow-covered house. |
| Snowman | A friendly, playful snowman. |

Supporting decorative elements may be added when necessary to improve the environment without introducing additional major interactive objects.

## 5. User Experience

### 5.1. Experience Type

**Relaxing + Discovery**

Users freely explore the snow globe at their own pace.

The experience should reward curiosity through subtle animations, visual effects, sounds, and hidden surprises.

There should be no required progression or specific order of interaction.

### 5.2. Core Experience Loop

1. Enter the experience.
2. Observe the snow globe.
3. Rotate and zoom the camera.
4. Discover interactive objects.
5. Interact with objects.
6. Enjoy visual and audio feedback.
7. Continue exploring freely.

### 5.3. Object Interactions

#### Christmas Tree

- Toggle or change decorative lights.
- Illuminate the star at the top of the tree.
- Trigger subtle magical particle or snowfall effects.
- Play a magical sound effect.

#### Christmas Cottage

- Turn window lights on or off.
- Reveal subtle hidden details, such as chimney smoke or a moving silhouette behind a window.
- Play a gentle doorbell or Christmas chime.

#### Snowman

- Perform playful animations, such as waving or wobbling.
- Change facial expressions.
- Reveal small Easter eggs.
- Play a playful sound effect.

All interactions should feel gentle, responsive, and rewarding.

## 6. Camera and Navigation

### 6.1. Globe View

The default camera mode.

- Full 360-degree horizontal orbit around the snow globe.
- Vertical rotation within reasonable viewing limits.
- Zoom in and out.
- Smooth camera movement.
- Automatic slow rotation when the user is idle.
- Pause automatic rotation during user interaction.
- Reset camera to its default position.

### 6.2. Focus View — Future Enhancement

A secondary camera mode that allows users to enter the snow globe and observe individual objects from a closer perspective.

- Select an interactive object from Globe View.
- Smoothly transition the camera through the glass enclosure and into the snow globe.
- Focus on the selected object.
- Allow close-up observation and interaction.
- Provide a way to return to Globe View.

The initial camera system should accommodate this future enhancement without requiring a major redesign.

## 7. Audio Design

### 7.1. Background Music

**Music Box + Magical Ambient**

- Gentle music box melodies.
- Magical ambient musical elements.
- Seamless looping.
- Calm and unobtrusive sound.
- Consistent with the relaxing Christmas atmosphere.

### 7.2. Environmental Audio

- Gentle winter wind.
- Distant Christmas bells.
- Subtle magical ambient sounds.

### 7.3. Interaction Sound Effects

- Christmas tree: magical chimes.
- Christmas cottage: soft doorbell.
- Snowman: playful sound effects.

### 7.4. Audio Controls

- Global sound toggle.
- Audio starts after an appropriate user interaction.
- Smooth audio transitions.
- Comfortable volume levels.

All audio should initially be generated programmatically using the Web Audio API.

## 8. User Interface

### 8.1. UI Style

**Immersive UI + Glassmorphism**

- Minimal interface.
- Translucent floating controls.
- Soft visual effects.
- Clean typography.
- Minimal visual distractions.
- Maximum emphasis on the 3D snow globe.

### 8.2. UI Components

- Product title.
- Sound toggle.
- Fullscreen toggle, where supported.
- Camera reset button.
- Short interaction instructions.
- Automatically hiding interaction hints.

Future Focus View may introduce a dedicated return button.

## 9. Device Support

**Desktop First**

### 9.1. Desktop

- Primary target platform.
- Mouse-based camera controls.
- Scroll-to-zoom.
- Click-based object interaction.
- Full visual experience.

## 10. Technology Stack

| Component | Technology |
|---|---|
| Programming Language | TypeScript |
| Frontend | Vanilla TypeScript |
| Build Tool | Vite |
| 3D Engine | Three.js |
| Rendering | WebGL 2 |
| User Interface | HTML + CSS |
| Audio Engine | Web Audio API |
| Package Manager | npm |
| Development Environment | Node.js |
| Version Control | Git |
| Source Code Repository | GitHub |
| Hosting Platform | ChatGPT Sites |
| AI Development | OpenAI Codex |
| Development Workflow | Cloud-based |

### 10.1. Technical Constraints

- Client-side web application.
- Static website deployment.
- No backend server required.
- No database required.
- No authentication required.
- No OpenAI API dependency at runtime.
- No frontend framework required.
- 3D models should initially be generated procedurally through code.
- Audio should initially be generated programmatically.
- No manual 3D modeling required.
- External tools and libraries should only be introduced when necessary.
- The application should remain portable and independent of hosting-specific functionality.
- Local development tools should not be required for the product owner to review the application.

## 11. Source Code Management

**GitHub**

The complete application source code must be maintained in a GitHub repository owned by the product owner.

Requirements:

- Maintain the complete and buildable source code.
- Track changes using Git.
- Preserve development history.
- Keep source code and project documentation up to date.
- Include all required configuration files and dependencies.
- Ensure the application can be rebuilt from the repository.
- Do not commit credentials, secrets, or sensitive information.
- Keep the GitHub repository aligned with the published application.

The GitHub repository should serve as the source of truth for the project.

Codex should manage source code changes and version control operations wherever supported and authorized.

## 12. Hosting and Deployment

**ChatGPT Sites**

ChatGPT Sites is the intended platform for hosting, previewing, and publishing the application.

Requirements:

- Publish the application through an accessible website URL.
- Allow the product owner to review and interact with the application directly through a web browser.
- Support an iterative development and review workflow.
- Publish updated versions after development changes.
- Maintain the corresponding source code in GitHub.
- Avoid requiring the product owner to build or run the application locally.

### 12.1. Platform Compatibility

Before full-scale development, validate that ChatGPT Sites supports the required technologies:

- Vite-based application builds.
- Vanilla TypeScript.
- Three.js.
- WebGL 2 rendering.
- Web Audio API.
- Responsive layouts.
- Mouse and touch interactions.
- Required browser functionality.

### 12.2. Source Code Synchronization

The published application and GitHub repository should remain consistent.

Automatic synchronization may be used if supported. Otherwise, Codex should use an appropriate export and source code update workflow.

Do not assume that native GitHub synchronization or automatic deployment is available without verification.

## 13. AI-Driven Development

OpenAI Codex will be used throughout the development process, including:

- Application development.
- 3D geometry generation.
- Material and lighting configuration.
- Animation development.
- Camera and interaction implementation.
- Procedural audio generation.
- User interface development.
- Debugging and testing.
- Performance optimization.
- Source code management.
- Deployment.
- Documentation.

OpenAI image generation models may optionally be used to create visual references, concept art, and textures.

All application source code should be generated and maintained through Codex wherever possible.

The product owner provides requirements, reviews generated results, and approves design decisions rather than manually implementing the source code.

### 13.1. Development Workflow

1. The product owner provides requirements or feedback.
2. Codex implements the requested changes.
3. Codex validates the implementation.
4. Source code changes are maintained in GitHub.
5. The application is published or updated on ChatGPT Sites.
6. The product owner reviews the application through its website URL.
7. Feedback is provided for the next development iteration.

The workflow should minimize manual technical operations performed by the product owner.

## 14. Development Scope

### Phase 1 — Minimum Viable Product

- Complete 3D snow globe.
- Simplified Clay Style environment.
- Magical Space background.
- Central Christmas tree.
- Christmas cottage.
- Snowman.
- Interactive object animations and effects.
- Camera rotation, zoom, and idle rotation.
- Background music and ambient audio.
- Interaction sound effects.
- Minimal immersive UI.
- Desktop.
- GitHub source code repository.
- ChatGPT Sites deployment.

### Phase 2 — Immersive Exploration

- Focus View.
- Camera transitions into the snow globe.
- Close-up object exploration.
- Enhanced object interactions.
- Additional hidden details.

### Phase 3 — Visual and Experience Polish

- Improved lighting and materials.
- Refined glass rendering.
- Enhanced animations.
- Additional Easter eggs.
- Improved audio quality.
- Performance optimization.
- Cross-device experience refinement.

## 15. Out of Scope

The following features are not required for the initial product:

- User-generated worlds.
- Runtime AI content generation.
- AI chatbot.
- User accounts.
- Multiplayer functionality.
- Competitive gameplay.
- Quests or mandatory missions.
- Scoring systems.
- Leaderboards.
- Complex customization systems.
- Large-scale virtual environments.
- Manual 3D asset creation.
- Backend services.
- Database integration.

## 16. Success Criteria

The product is considered successful when:

- The snow globe feels magical, cozy, and visually appealing.
- The Simplified Clay Style is consistent throughout the scene.
- Users can naturally rotate, zoom, and explore the world.
- All three main objects provide meaningful interactive feedback.
- Animations and camera transitions feel smooth.
- Audio complements the experience without becoming distracting.
- The interface remains minimal and intuitive.
- The entire application runs as a static website.
- The application is accessible through a published ChatGPT Sites URL.
- The complete source code is maintained in the product owner's GitHub repository.
- The product owner can review new versions without running the application locally.
- The source code is generated and maintained through OpenAI Codex.

## 17. Implementation Flexibility

This specification defines product requirements, experience design, technology constraints, and the intended development workflow.

Detailed implementation

<!-- The uploaded source text ended here, mid-sentence. The rest of this file preserves all content that was available in the conversation. -->
