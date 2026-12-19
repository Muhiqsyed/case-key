# Case Key

A small exhibition installation tool for a crew working across a shared case. The front and rear sheets show one layout from opposite standing edges, retain stable tray IDs, and turn the position and physical marker angle without rotating the labels. Move trays, check footprints, and print or export the new layout.

## Run on Windows

1. Unzip the project.
2. Open `dist/index.html` in Edge, Chrome, or Firefox. No install, network, or account is needed. Alternatively, from the project directory run `py -m http.server 8000 --directory dist` then visit `http://localhost:8000`.
3. Optional developer checks: install Node.js 18+ and run `node --test tests/case-key.test.cjs`. There are no npm dependencies.

## A one-minute install check

- Tray 01 begins at **front A1 / rear D3**. It occupies two bays, so the rear anchor is D3 rather than E3.
- Set its front column to **B**, keep row 1 and angle 0°, and save. The same ID now appears at **front B1 / rear C3**, with its rear marker at 180°.
- Change row to 2 and save again. The tray would cover the case's fixed support; the app refuses the move and both sheets retain the saved result.
- Download the position CSV and check `"01","River pebble tray","B1","0","C3","180","2","1"`. Use **Print install sheet** to print both maps and the tray key or save them to PDF with the browser.
- Use **Restore sample** to return to the original configuration.

## How the two sheets agree

A finite grid models bays with a fixed central post. A tray has an immutable ID, rectangular footprint and marker orientation; quarter turns swap width/depth. Rotating the view 180° around the case center sends a front footprint at `(x,y,w,h)` to rear `(columns−x−w,rows−y−h,w,h)`. This maps every occupied bay, not just the anchor. The rear physical marker turns two more quarter turns. The app draws each view from the same placement state and rejects blocked, overlapping or out-of-bounds footprints before committing.

## Scope

One fictional 5×3 case, five synthetic trays, one blocked bay, no persistence or measured dimensions. Orientation is a planning aid, not an installation or conservation safety specification. Changes disappear when the tab closes; export before leaving. AI-assisted prototype, not evidence of unaided authorship.
