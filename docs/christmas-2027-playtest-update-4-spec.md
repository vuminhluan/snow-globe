# Christmas 2027 Playtest Update 4

This specification records the changes agreed after the latest Cloud playtest. It builds on the [previous UX decisions](christmas-2027-ux-brainstorm.md). The goals are predictable camera controls, clearer proportions in close-up scenes, and discoveries that fit the village's quiet atmosphere on desktop and mobile web.

## 1. Camera controls

- In Globe View and Village View, holding and dragging the left mouse button rotates the camera at a constant distance. Ignore wheel input until the button is released. Once released, scrolling zooms as usual. This applies to horizontal, vertical, and diagonal drags at all supported zoom levels.
- When a downward orbit reaches a limit near the terrain, stop tilting and keep the current camera distance. At close-up viewpoints, visitors continue to look around from a fixed position.
- On touch screens, one finger looks around and two fingers pinch to zoom in overview views. Dragging directly on the snowman continues to turn the snowman while the camera stays still.

## 2. View transitions

- Use a gentle camera push in from Globe View to Village View and a pull back in the reverse direction. Keep the viewing direction consistent and ease into and out of the movement.
- Use a brief, clearly perceptible fade when visiting a close-up point, selecting a card for inspection, returning via **Back to Village**, or using **Reset View**. Switch to the destination framing during the fade.
- **Back to Village** restores the exact previous Village View angle and zoom. **Reset View** restores the default framing for the relevant overview.
- Check both transition styles on desktop and mobile. Moving between the overview modes should feel like approaching or leaving the globe. Entering close-up viewpoints should feel calm and avoid reinstating the Street View-style camera descent.

## 3. Christmas tree cards

- Hang six handmade, folded cards. Write all six notes in English from the perspective of people in the village. Keep the established handwriting style and English and Vietnamese font coverage.
- At the start of each visit, choose positions from a set of suitable branches. Spread the cards across different heights and sides of the tree. Check for overlap with other cards and ornaments and keep selected positions reachable. Keep the arrangement stable during the visit.
- Reduce the physical size of the hanging cards. Retain a generous touch area and let one easy-to-see card sway gently to invite a tap without an on-screen hint.
- Preserve the close-up inspection flow. On opening, animate the cover unfolding in front of the visitor at a readable size, with the tree faintly visible behind it. Play a short, soft paper sound when audio is enabled. Keep the camera steady and restore the exact preceding view when the card closes.

## 4. Café interior and cups

- Keep the window-side table as the main viewpoint and add two smaller tables with chairs, set back and offset to the sides. Scale down the lamp and horn-style music box. Keep the music box easy to tap from outside, and retain its existing behavior of advancing the village soundtrack.
- Decorate lightly for Christmas. Use a few visual accents such as greenery around the window, a warm string of lights, and a small tree. Give the cups behind the window readable seasonal motifs, such as snowflakes, holly, or candy-cane stripes.
- Start with two interactive cups near the counter edge. Tapping a cup makes it wobble. Several quick taps on that same cup make it tip, fall behind the counter, and disappear. Play a light clink when audio is enabled. The effect can use a short staged fall.
- A fallen cup stays gone for the rest of the visit, including when the visitor leaves the café and returns. Reloading the page or opening it in a new tab restores all cups.

## 5. Santa and the sleigh

- Refine the figures and sleigh to suit the village's soft clay style. Round the sleigh body and Santa's pose, seat him securely, and show both hands holding separate, gently curved reins. Give the gift sack a fuller shape with a tied opening and one or two parcels peeking out. Check readability from side and three-quarter views on a phone.
- On each appearance, the sleigh flies one wide, slow circuit above the village, inside the globe. Add a gentle rise and fall and a slight lean into the turn. Frame the route so the team is visible from Village View and can be spotted by looking up from scenic viewpoints. Visitors retain control of their camera.
- Trail sparse, warm golden stardust along the path the sleigh has just traveled. The flecks should vary in brightness and size, then quickly thin out and fade.
- Use a short, clear, cheerful sleigh-bell cue with a soft decay just before the team comes into view. Respect the visitor's sound setting and keep the cue gentle alongside the selected village soundtrack.
- On clicking or tapping the sleigh, release a few wrapped gifts from the sack. The gifts drift backward, tumble gently as they fall, and fade in midair within about one to two seconds, above houses and terrain.

## 6. Snowman reactions

- Keep the usual random reactions for isolated taps, including waving and outfit changes. Preserve the direct drag gesture and the orientation it sets.
- During a burst of taps, show an annoyed expression and a small comic speech bubble with symbols such as `!@#$%`. Further taps trigger a staged cartoon collapse. The head rolls aside, the body slumps into pieces, and the hat falls last. A small puff of snow can mark the impact.
- Count taps separately from drags. Use a short window for consecutive taps so casual interactions do not cause a collapse. As a starting behavior, let the snowman reassemble after a brief pause and retain its previous orientation.

## 7. Frozen lake penguin

- Start with one opening in the ice near the shore viewpoint. Occasionally show ripples as a penguin surfaces, hops onto the ice, and stays long enough to notice and tap. If left alone, it goes back into the water.
- The first tap startles it. It flaps and makes a short call when audio is enabled. A follow-up tap makes it give an annoyed look and dive with a small splash and ripples.
- Test whether visitors can spot and tap the penguin from the shore on desktop and mobile before considering a second opening.

## 8. Presents around the Christmas tree

- Keep the many decorative presents around the foot of the tree. Let visitors discover the interactive boxes from the tree viewpoint.
- Give one group of three boxes a chain reaction. Tapping the first makes it wobble and nudge the second. The second nudges the last box, whose lid opens slightly to reveal a small wooden bird. Let the bird tuck back inside and the lid close after a brief pause.
- Add two individually openable boxes. One reveals a paper star that unfolds and casts a warm glow. The other reveals a gingerbread figure that pops up, does a short dance, and bows. Keep the reveals in the scene near the base of the tree so visitors can watch from their current viewpoint.
- Play a soft paper rustle and a light lid pop when an individual box opens and sound is enabled.

## 9. Chimney smoke

- Use soft, rounded puffs of pale gray-white smoke. Let each puff rise slowly, expand, blend into the others, and fade as it drifts lightly to one side.
- Stagger the timing across cottages. Tapping a chimney produces a slightly fuller puff before the chimney returns to its usual rhythm.
- Check the effect on a few cottages first. Keep the plumes visible against the night sky and maintain smooth movement on phones.

## 10. Snow cover and cottage paths

- Make settled snow the dominant ground cover. Keep the main lanes visible as cleared surfaces, and build up soft, shallow snow along their edges.
- Connect each cottage doorstep to the nearest main lane. Give the short approach a thin layer of snow with a few stepping stones showing through. Let snow gather lightly along the sides while keeping the route readable from Village View.
- Move the bench that crosses the approach to the cottage at the rear of the village. Position it beside the lane and orient it toward the lane. Review the other approaches from above and at closer range to catch benches, lamps, shrubs, or snowbanks that block a route.

## 11. Village background music

Keep three tracks and give each a distinct mood, pace, and instrumental sound.

- **Lantern Waltz** is the default when sound is enabled. Use warm piano as the main sound, with understated strings and a light Christmas character. Aim for a track visitors can listen to comfortably for an extended visit.
- **Skating Day** is brighter and more playful, with a noticeably stronger pulse. Use light plucked strings and occasional bells to distinguish it from the default.
- **Midnight Snow** is quiet and spacious, with sparse piano and a soft sustained background. Leave room between musical phrases for village sounds.

Aim for one to two minutes per track before it repeats, with some variation and a smooth loop. Keep each track at a comfortable background level so sounds like paper turning, a gift box opening, and Santa's bell remain clear. Each tap of the café music box still advances to the next track, and the selected track continues across viewpoints. Sound starts muted.

## Playtest checks

- Confirm that rotating never changes camera distance, including while scrolling during a held drag. Confirm that scrolling resumes zooming after release and that touch gestures still work.
- Check that the overview push and pull feel gentle and that each close-up and reset fade is visible. Verify that returning to Village View restores the visitor's angle and zoom.
- On a phone, check card selection and legibility, café proportions and cup selection, and the visibility of Santa, the sleigh trail, and the penguin.
- Verify that dropped cups stay gone across viewpoint changes, gifts vanish above the terrain, and rapid taps trigger the snowman's collapse without interfering with rotation.
- Verify that both gift reveals and the three-box chain reaction can be seen from under the tree. Check that the smoke reads as soft, rounded puffs and that every cottage path reaches the main lane with its stepping stones visible and no obstacles in the way.
- Test with sound on and off, and compare scene smoothness with the current release on desktop and mobile.
- Cycle through all three tracks in the café. Check that their moods are easy to tell apart, the loops sound smooth, and the track continues when leaving the café.
