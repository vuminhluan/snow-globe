# Christmas 2027 UX Upgrade Decisions

These decisions follow hands-on feedback on Christmas Snow Globe V2. The current experience felt smooth on desktop and mobile web, and Village View was the preferred way to see the whole village. Dragging to look around in Immersive View caused dizziness on both device types, as did some Street View-style camera movement. The upgrade should preserve the village overview and make close-up exploration more comfortable.

## Village View and close-up exploration

- Open with an exterior view of the whole snow globe. Show an **Explore Village** button that takes visitors to Village View, the main way to explore.
- Replace Street View-style walking between destinations with a brief fade to the new viewpoint. Use the same transition when returning to Village View.
- Keep two small magnifying glasses visible in Village View, one at the foot of the Christmas tree and one by the frozen lake. Give them larger touch targets on mobile. Let visitors discover the café and other object interactions through the scene itself.
- At close-up viewpoints, keep a small **Back to Village** button in the same corner. It returns visitors to the exact Village View angle they left.
- At scenic viewpoints, keep the visitor in one place and let them look left, right, up, and down with a mouse or touch. The foot of the Christmas tree and the frozen lake shore are the first examples. Visitors can look up at the tree and sky or down at the ice near their feet.
- Match camera freedom to the activity. Hold the camera steady while visitors read a card. At a window viewpoint, let visitors look around within the view afforded by the window.
- Prototype a drag that turns gently and stops when released. Tune drag sensitivity and fade duration on desktop and mobile using the tree and lake viewpoints.

## Village architecture

- Keep the village predominantly low-rise, with a few two-storey cottages for variety. Retain the simplified, clay-like European cottage style from [the V2 specification](christmas-snow-globe-v2.md).
- Try three forms that read clearly from Village View: a low cottage with a broad roof, a cottage with a dormer, and a narrower two-storey cottage with two rows of windows.
- Place taller cottages selectively around the edges of the village or plaza, where they can add depth while keeping the Christmas tree visible.

## Christmas tree cards

- Hang a small set of individually recognizable cards on the tree. In Village View, visitors can rotate the village to find a card, select it for a fixed close-up, then select it again to open and read it. Start by trying three cards. If individual cards are hard to tap on mobile, try a shared tree hotspot that lets visitors choose a card up close.
- At the tree viewpoint, place a gently swaying card on an easy-to-see branch. Let the motion invite a tap without an instructional message.
- Open the card large and centered in front of the visitor, with the tree still faintly visible behind it. Closing the card returns to the exact view the visitor had before opening it.
- Give the cards a handmade look, with lightly textured paper, distinct cover colors, and a small drawing that reflects the sender.
- Write short fictional notes from people in the village. For example, the café owner could invite passersby in for a cup of cocoa.
- Write each card in a single language. Use a legible handwriting font that supports English and Vietnamese, including Vietnamese diacritics. Check readability on a phone.
- Visitor-written cards and the ability to hang them on the tree are ideas for a later release.

## Café and village music

- Add a café with a furnished interior and an outdoor seating area with umbrellas, tables, and chairs. Keep the seating area unoccupied.
- Let visitors discover the café through its appearance. Use a subtly distinct palette, such as moss-green umbrellas and a broad window with a warm glow, together with the outdoor seating. Keep the window free of a magnifying-glass marker and let visitors tap it to enter the viewpoint.
- Frame the view around a table beside the window. Put a small lamp and the music box within easy reach, with the counter visible farther back. Visitors can look around within the view from outside.
- Each click or tap on the music box advances to the next background track, looping to the first after the last. The selected track plays throughout the village and continues after the visitor leaves the café. Try three tracks with distinct moods for the first version.

## Winter Park snowman

- A quick click or tap randomly triggers a reaction, such as a wave or an outfit change. Visitors get a surprise each time they interact. Try avoiding the same reaction twice in a row.
- Start with three outfits, two cozy and one playful. Use two knit hat-and-scarf sets and a tall black hat with a red bow tie for the playful outfit.
- Drag directly on the snowman to turn its entire body left or right. It keeps the chosen orientation when released. The camera stays still during the drag.
- Leave the drag gesture for visitors to discover on their own.
- Distinguish a quick tap from a drag using a small movement threshold. Releasing after a drag completes the turn and preserves the current outfit.

## Snow on small trees

- Make a few small trees respond to a click or tap with a gentle sway, a rustling sound, and clumps of falling snow. Leave some snow on the branches, then gradually restore the snow cover after a few seconds.
- Start with an easy-to-reach tree near the frozen lake and scatter a few more along the village paths for visitors to discover.

## Santa's sleigh

- For the first release, use an occasional, short flyby of Santa and his reindeer inside the globe. Let the sleigh glide slowly enough to watch from Village View or to spot by looking up from a scenic viewpoint.
- A brief sleigh bell cues the flyby, followed by a cheerful musical phrase and sound effects when audio is enabled. Resume the visitor's selected background music afterward. Let visitors keep control of their view throughout.
- Leave a few short-lived, warm points of light behind the sleigh. Let them fade quickly so they help visitors notice the flyby with sound off.
- Prioritize a clear silhouette, a readable flight path, and gentle motion. Detailed reindeer and Santa animations can be explored in a later version.

## First prototype

Start with one complete path from the exterior globe view through Village View to the foot of the Christmas tree. Include at least one card visitors can discover, open, and close before returning to their previous Village View angle. Then try the frozen lake viewpoint to test looking down at nearby ice and back up at the sky. On desktop and mobile, check drag comfort, how easy it is to select a target, and whether the scene stays smooth as new scenery and effects are added. Once the café is available, check whether visitors find the window and try tapping it on their own, especially on mobile.
