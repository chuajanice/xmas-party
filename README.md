# 2026 Christmas Party

## Open the presentation

Extract the entire ZIP, open the `project` folder, and double-click `index.html`. Keep `index.html`, `css`, `js`, and `assets` together. All images, fonts, scripts, and styles are local. On a phone, landscape orientation gives the 16:9 slides more room.

Use the side arrows or the keyboard’s left and right arrow keys to move through all eight slides. The opening and closing slides share the original party design and theme.

## Add or replace the songs

Copy the three prepared MP4 files into `assets/audio/`. Use the exact lowercase names below. Replace an existing file of the same name to change that clue, then reload the presentation.

| Button on slide 4 | File inside the project |
| --- | --- |
| 1 | `assets/audio/song1.mp4` |
| 2 | `assets/audio/song2.mp4` |
| 3 | `assets/audio/song3.mp4` |

Each MP4 needs a playable audio track. AAC audio in an MP4 container is a practical choice for desktop and Android browsers. To use other filenames, update the three entries in `songs` at the top of `js/script.js`.

Select a number to start its audio. Select it again to replay from the beginning, or choose a different number to switch. Playback stops when you leave the slide or switch away from the browser tab. A missing or unreadable file produces an on-screen message naming the file to check.

## Run Charades

On slide 5, choose a number to flip one card. The other two stay face down until you select **Reset cards**. Leaving the slide also resets the round.

| Card | Word |
| --- | --- |
| 1 | Crab |
| 2 | Butterfly |
| 3 | Bubblegum |

## Edit the design

`index.html` contains eight slide sections and reusable artwork templates. Text remains live HTML. The positioned image layers follow the PowerPoint’s drawing order, crops, mirrors, and rotations. The edge clipping of trees, parcels, and greenery belongs to the source composition.

The 11 original PNGs are in `assets/images/`, and the four embedded typefaces are in `assets/fonts/`. The small browser-tab icon comes from the deck’s gold tree. The original fonts are ITC Cheltenham Condensed, Bricolage Grotesque 28, Canva Sans, and Rumble Brave Script.

`css/style.css` scales the design, sets the original colors and spacing, and controls slide fades and card flips. The layout uses the deck’s 1440 × 810 point coordinate system. `js/script.js` handles navigation, audio, and card state. The presentation supports the browser’s reduced-motion setting.
