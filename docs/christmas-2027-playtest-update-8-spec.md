# Snowbound Village — Playtest Update 8

This update follows [Playtest Update 7](christmas-2027-playtest-update-7-spec.md). It refines the bell and fox scenery, simplifies the controls, and introduces seven secret achievements with shareable images. The player-facing name is **Snowbound Village**.

## Bell among the fir branches

- Set the bell inside the fir canopy, attached to a natural branch. Remove the branch that projects outward just to hold it.
- Use a shorter, thinner hanging cord, mostly hidden by foliage. Reduce the red ribbon so that only a small part peeks out before the snow is cleared.
- Preserve the snow reveal and the bell's sway and clear ring when tapped.
- If the visitor rings the bell five times within five seconds, let the cord slip and the bell fall into the snow. Add a soft final impact and leave the bell lying on its side, slightly embedded.
- Count successful rings, not taps that do not ring the bell. Slow, occasional rings should not make it fall.
- Once it falls, the bell cannot ring or return to the tree during that visit. Reloading the page restores the initial state.

## Fox tracks and shelter

- Replace the raised round snow patches under the paw prints with shallow impressions in the snow. Use a subtly darker interior and a thin, slightly raised rim.
- Stagger the prints and vary their spacing and angle slightly along the trail to the fox.
- Enlarge the snowy shrub and add two small firs behind it, offset from each other and at different heights.
- Leave the fox's tail visible and room for its head to rise. Keep the Café entrance, window, and seating clear.

## Name and controls

- Use **Snowbound Village** as the experience name. Set the browser tab title to **Snowbound Village · Snow Globe**. Remove the year from player-facing titles and text.
- Show only the controls appropriate to the initial Globe View from the first visible frame. Avoid showing four bottom buttons briefly before reducing them to three. Apply the same behavior on mobile.
- Start with sound off. Make **Enable sound** clearly visible, including on mobile, and show a small prompt such as “Turn on sound for music and village sounds.” Dismiss the prompt after enabling sound and change the button to **Sound on**. Never enable audio automatically.
- In Explore Village, provide **Hide controls** and **Show controls**. Hiding removes the bottom buttons and gesture hints while leaving the toggle available. Keep sound and the top controls accessible.
- Keep **Back to Village** available in close-up views so visitors can always return.

## Secret achievements

- Track achievements for the current page visit only. Preserve them across view changes and clear them on reload.
- Do not show a trophy button, locked entries, a total count, or other achievement hints before the first unlock.
- On the first unlock, show a small notification and reveal the trophy button in the upper controls. Keep the button available for the rest of the visit.
- Each notification shows the achievement illustration and title, can open the collection, and dismisses after a few seconds. Show multiple unlocks in order without interrupting exploration.
- The collection lists only unlocked achievements, each with its own illustration, title, and short description. Unlock each achievement once per visit. Sound being off must not prevent progress.

### Achievement definitions

| Title | Illustration | Short description | Unlock condition |
| --- | --- | --- | --- |
| A Jolly Surprise | Santa hat and smiling face | Made Santa laugh. | Trigger Santa's laugh after a successful gift release. Ensure a laugh occurs after a few successful releases and give Santa a visible happy reaction when muted. |
| Christmas Melody | Music box and a musical note | Found Jingle Bells in the music box. | Select Jingle Bells in the Café music-box cycle, even if sound is off. |
| Lights Out | An unlit street lamp | Turned off every street lamp. | All interactive street lamps are off at the same time. |
| Melting Away | A fallen snowman and hat | Knocked down every snowman. | Every snowman has completed its collapse during the visit. |
| A Starry Gift | A glowing paper star | Uncovered the glowing star. | Open the gift that reveals the star. |
| Café Mishap | Broken ceramic cups | Broke all three café cups. | All three distinct Café cups have fallen and disappeared. |
| Sleepy Village | Dark cottage windows | Turned off the lights in five cottages. | At least five distinct cottages have their lights off at the same time. |

Once unlocked, an achievement stays unlocked even if lights are switched on again.

## Sharing and saving achievements

- Offer **Share** after at least one achievement is unlocked. Create an image with the Snowbound Village title and only the visitor's unlocked achievements, including their illustrations, titles, and descriptions.
- Use a softly blurred snow globe background with clear, readable text. Keep the image legible on a phone and do not include locked achievements or personal information.
- On desktop, copy the image to the clipboard when the browser supports it. Confirm success and offer **Save image** as a fallback if copying is unavailable or denied.
- On mobile, offer the device share sheet when image sharing is supported. Always provide **Save image** as a fallback so the visitor can keep the image on the device.
- Keep saving available from the collection. If an image preview is shown, let the visitor close it without sharing.

## Playtest checks

- Check the bell from several angles. Ring it slowly, then five times within five seconds. Confirm it falls once, lies sideways, and cannot ring again until reload.
- Inspect the fox's tracks and shelter on desktop and mobile. Confirm the prints look pressed into the snow and the tail remains easy to select.
- Reload on desktop and mobile. Check that the bottom controls do not flash or change count during startup, sound starts off, and the sound prompt is readable.
- Hide and show the Village controls. Confirm sound remains accessible and close-up views still offer Back to Village. Check the page title and visible text for the old year.
- Verify there are no achievement clues before the first unlock. Trigger each condition, including with sound off, and check that notifications and the collection show only earned achievements.
- Test lights in different orders and switch some back on. Check that the required lights are off simultaneously at unlock and that earned achievements remain available until reload.
- Copy, share, and save the achievement image where supported. Check permission-denied and unsupported-browser fallbacks, image readability on mobile, and the absence of locked achievements.
