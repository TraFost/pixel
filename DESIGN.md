# DESIGN.md

How the site looks and why. `AGENTS.md` covers the implementation.

## Decisions already made

Rahman chose these. Do not reopen them.

- No header, navigation bar or footer anywhere. The room is the menu.
- The room is the whole home page, with nothing laid over it except Rocky's speech bubble and, while
  he is being talked to, his dialogue box.
- Sound is on by default. The radio in the room switches it.
- Objects navigate to pages with an animated transition. There are no side panels.
- The art source is an Aseprite file, and he wants it hand-drawn there eventually.
- Touch screens show the outlines and the object labels all the time: there is nothing to
  hover with.
- An upright tablet shows the desk large and pans, like a phone. It does not shrink the room to fit.

## Look and feel

**Surfaces**
- Night is the default surface. Anything made of paper takes the `paper` class so its tokens flip.
- Square corners, 3px borders, hard offset shadows. No gradients for decoration, no blur, no rounding.
- Colours come from `styles/tokens.css`. Text passes WCAG AA: on paper use ink, shadow or deep amber;
  plain amber and sage fail there.

**Type**
- IBM Plex Sans for anything you read. Pixelify Sans for headings and dialogue. Silkscreen for tiny
  labels. IBM Plex Mono for metadata, code and tables. Never set paragraphs in a pixel font.

**Motion**
- Anything that moves stops under `prefers-reduced-motion`.
- Page transition: the screen dissolves into big pixels from the clicked point, a one-line loader shows,
  the next page dissolves in.

## The room

- Fills the viewport. The art is 480×270 and is only ever shown at whole device pixels per art pixel.
  Leftover screen is filled by repeating the wall's edge column and a wrapping floor tile.
- Landscape: the whole room always fits. Portrait: the room is wider than the screen, pans sideways and
  starts centred on the desk.
- The window shows the sky over Tangerang as it is now, and the wall clock its time. The lamp-lit room
  itself stays as drawn at every hour.
- Hovering an object shows an outline and a small label directly under it. The cat has an outline but no
  label. Rocky is drawn over the hover pictures; labels still show over him.

## Rocky's dialogue box

- The translator Grace builds in *Project Hail Mary*: a night pane with a hard border.
  No title bar and no portrait (Rahman did not like either): a × in the corner closes it.
- The pane is a transcript: "You" and "Rocky" in Silkscreen on the left, the words on the right, his in
  Pixelify Sans.
- Words still in Eridian are sage bars over the space the word will take, one bar per note of its chord,
  higher for a higher note. They become English one at a time, so the line never reflows. (A grid of note
  names, as the film's script sets Eridian out, was tried: Rahman preferred the bars.)
- His line is always three rows, so the box never grows: a long answer rolls up like a readout, and only
  the sentence being said is shown in Eridian.
- The choices are a game menu with an amber cursor, two to a row, then a prompt row on the deepest night.
- No status bar: the voice is always on with sound, so there is no switch to hold.
- It sits along the bottom and should not cover Rocky: when he stands in the bottom strip and the top
  has room, it moves to the top.
- On a phone the choices are one to a row. On a short screen
  (a phone on its side) the choices sit side by side.
- What Rocky says in the room, unasked, is a paper speech bubble above him, kept on screen. On a
  touch screen it sits below him, under the "Talk" label, clear of the object labels.

## Pages

- Each page is a window: title bar with Back, pixel headings, status bar.
- Reading pages fill a block bar under the title bar as they scroll, and sections below the fold fade up
  as they arrive. Nothing already on screen is ever hidden.
- Pages that are read fill the whole screen, like a maximised window: every case study, and an open
  note, and About. The lists and Contact stay windowed.
- With a mouse, on a screen at least 56rem wide and 36rem tall, a windowed page is no taller than the
  screen and up to 64rem wide, so the page itself never scrolls. The two lists fill the screen's
  height; Contact's window is only as tall as its sheet (stretched, it left a lot of empty paper): Rahman did not want to scroll to see what a
  page holds. Its heading and lede share one line. If the content still does not fit, the window's pane
  scrolls. Smaller screens and touch screens keep a narrow window on a page that scrolls.
- **Work** is a game menu: one-line rows on the left with a cursor beside the chosen one, and on the
  right a panel with the chosen project's summary, tags and reading time. Hover or focus chooses a row;
  the row and its panel are one link. On a phone each row carries its own summary, cut to two lines.
- **Notes** lists its disks the same way under the category filters, with the same numbered rows and
  cursor and no disk icons (Rahman wanted the two lists to match): titles on the left, the chosen
  note's date, summary and opening words on the right.
- **Case studies** have a hero with facts, a chapter list that sticks (a rail on desktop, a strip under
  the title bar on narrow screens) and marks the chapter being read, then the chapters. Code and tables
  sit in bordered panels with a caption bar.
- **About** is one scrollable, full-screen notebook with a compact single-row section index. The current section has a restrained underline. The index appears only inside the blue title bar after scrolling past the introduction, replacing the file label while leaving Back and the window dots accessible and progress below. It scrolls horizontally on phones and hides at the top; there is no second index below the About title. About me and Beyond engineering use small reading headings with all writing visible; no page or interest tabs. The year recap keeps its interactive year selector: year markers joined by a rule, scrolling sideways between ◀ ▶ buttons, with no visible scrollbar; a year with several entries shows them stacked on one page. Technical skills use compact rows, with current exploration separate from professional experience.
- **404** keeps the telephone's message and adds a strip of night under it: Rocky, a row of floppy
  disks to hop over and a lit doorway home, at whole screen pixels per art pixel. The disks and the
  doorway are drawn in CSS from the tokens.
- **Contact** is a sheet of writing paper, with no picture on it. The links come first and are never
  hidden. The envelope opens to a short letter: it sits beside the links where the window fits the
  screen, and under them elsewhere. Where the window fits the screen each link is one row, label then
  value. The sheet ends with the local time in Tangerang.

## The art

The source is `assets/source/room.aseprite`: 480×270, RGB, 12 frames of 100 ms, 29 colours.

So far every pixel was generated by `seed.mjs`. Do not describe the art as hand-drawn.

The social preview has its own source, `assets/source/grace.aseprite` (240×126, five layers),
exported to `public/art/og.png` at 5× by `bun run art`. When it changes, raise `?v=` on its address in
`app/layout.tsx`: sites that show link previews keep the old picture otherwise. It shows an astronaut in Ryland Grace’s red
flight suit (the suit is fan art; the face is not Grace’s and not the actor’s), the planet Adrian in
the window, and Rocky, from Andy Weir’s *Project Hail Mary*. Edit this source separately from the room;
the room seed does not generate it.

The browser-tab icon uses the room’s waving Rocky pose, exported to `app/icon.png` by `bun run art`.

**Layers**, back to front: shell, window, print, pinboard and clock, bed, person, floor things,
bookshelf, radio, desk, lamp and mug, computer, floppies, notebook and photo, telephone, chair, cat.
Then the hidden layers the page needs:

| Hidden layer | Purpose |
|---|---|
| `alt/cat` | The cat being petted. Swapped in for the `cat` layer inside the `cat` slice after a click. An `alt/<name>` layer works for any layer that has a slice of the same name. |
| `hover` | The outlines shown on hover and focus. Redraw it when an object changes shape. |
| `floor tile` | Bare floor, 480×108. The page tiles it, so it must wrap left to right and top to bottom. |
| `state/sky/<name>` | What the window shows: `night`, `clear` (a clear night), `dawn`, `day`, `dusk`, `grey` (overcast or rainy daylight), and `rain`, the streaks alone, laid over any of them. A `state/<slice>/<name>` layer is exported on its own, cut to the `state/<slice>` slice: as one picture if its frames are all the same, otherwise as a strip of the 12 |
| `state/clock/hour`, `state/clock/minute` | The clock's hands. Frame *n* is the hand at *n* o'clock, or at *n* × 5 minutes. The hour layer carries the face, to cover the hands drawn in the room |
| `actor/rocky/<pose>` | Rocky's twelve poses: `run`, `wave`, `sleep`, `watch`, `talk`, `offer`, `bump`, `notice`, `tinker`, `cheer` (both arms up), `think` (one claw raised and tapping, dots above him), `droop` (shell lowered, a question mark above him). Each is exported on its own with no room behind it. `actor/<name>/<pose>` layers work for any character that moves about the room. |

**Slices**

| Slice | Purpose |
|---|---|
| `work`, `notes`, `about`, `contact` | Click targets that open pages |
| `radio` | Click target that switches sound |
| `cat` | Click target for the cat. Taller than the cat: the hearts need the headroom |
| `state/sky`, `state/clock` | The window's glass and the clock's face: where the `state/…` layers are cut from and shown |
| `loop/steam`, `loop/caret`, `loop/zzz`, `loop/notes`, `loop/tail` | Animated regions, played across the 12 frames. `loop/notes` is hidden while sound is off, so frame 1 must have no notes in it |
| `crop/print` | The print, shown on the "This room" case study |
| `actor/rocky` | The box Rocky's poses are cut from. He stands two pixels above its bottom edge, in the middle |
| `stop/rocky/rug`, `cat`, `bed`, `desk` | Places he goes: his box lands with the middle of its bottom edge on the middle of the slice's. The order he visits them in is the script in `Rocky` (`PixelRoom.tsx`) |

Keep click-target slices tight to the object: the label hangs directly under the slice.

**Edges.** The right-hand pixel column must hold only wall and floor; the page repeats it sideways. The
top-right pixel is the wall colour used above the art.

**Palette**, dark to light. Stay inside it.

| Ramp | Colours |
|---|---|
| Night / wall | `#14171F` `#1B202B` `#242A38` `#323A4B` `#434C5E` `#525761` |
| Blue | `#5A6C7E` `#738A9B` `#9DB1BE` |
| Lamp-lit wall | `#473B46` `#634A47` |
| Sandstone (Rocky only) | `#8B705B` `#B0967A` |
| Wood / amber | `#33262A` `#4E3830` `#74503C` `#9C6B46` `#C58A52` `#E0AE74` `#F1D3A0` |
| Sage | `#414E47` `#63735E` `#8C9B7C` `#B3C0A2` |
| Plastic / paper | `#7C7A70` `#A6A08D` `#CDC5AD` `#F4EEDF` |
| Ink | `#292D32` |

**Drawing rules**
- Three-quarter view: front wall plus visible top faces. Furniture against the wall has its top-back
  edge at `floor line − height`.
- The room is drawn as a rainy night, which is what shows until the page knows the hour and weather.
  Light comes from the desk lamp (warm), the screen and the window (cool). The wall goes
  mauve by the lamp and blue by the screen.
- Top faces are one step lighter than front faces. Contact shadows are one step darker.
- Dither only at the edge between two steps of a ramp, never across a whole surface.
- Screen, lamp underside, LEDs, city lights and rain are flat bright colours.
- Living things (the cat, the sleeper, the print) use fixed, hand-picked colours, a clear silhouette and
  a face. Two earlier attempts were rejected: a curled-up cat that "looks like a bug" and a sleeper
  drawn as a ridge under a blanket. Look at an enlarged render before calling a sprite done:
  `ZOOM=x,y,w,h,scale bun run art` writes `zoom.png` (git-ignored; delete it afterwards).
- The print above the lamp is fan art of Guts, from Kentaro Miura's *Berserk*, and the visitor is fan art
  of Rocky, from Andy Weir's *Project Hail Mary* (a faceted sandstone boulder on five thick limbs, each
  an upper arm, an elbow knuckle and a forearm on a three-fingered hand; green mineral at the joints;
  no face). Keep both credits in the "This room" case study.
