# Terminalsticker "Druk op knop voor parkeerticket", drukbestand

New terminal sticker (December 2026) for the inrijzuil: it goes above the ticket button, the arrow points down at the
button. It is not on the sheet `TerminalStickers_September2026.pdf`; it is built in the same language as that sheet:
white sticker, navy artwork, the navy disc with the white arrow down (`py-atom-icon-arrow-down-circle`) as on
`py-app-sticker-terminal-bankpas-invoeren`, corner radius 3.59 mm.

Visual instead of copy: a pictogram row "finger on button > parking ticket" carries the message. The three pictograms
(hand on button, chevron, ticket with P and barcode) are new drawings for this sticker, not library atoms.

| Variant | On the sticker | Trim | Page (3 mm bleed) |
|---|---|---|---|
| `beeld-tekst` | pictogram row, "Druk op knop" (bold 6 mm), "Press button" (italic 4.4 mm), arrow | 60.0 x 47.9 mm | 66.0 x 53.9 mm |
| `beeld-klein` | pictogram row, one small line "Druk op knop voor parkeerticket" (3.6 mm, first words bold), arrow | 60.0 x 40.3 mm | 66.0 x 46.3 mm |
| `beeld` | pictogram row and arrow, no text | 60.0 x 35.7 mm | 66.0 x 41.7 mm |

| File | What |
|---|---|
| `parkingyou-terminalsticker-druk-op-knop-<variant>.pdf` | Print file: DeviceCMYK, PY-Blauw 100/83/0/17, Ubuntu embedded, TrimBox and BleedBox set, cut line 0.25 pt in the spot colour `CutContour` (overprint), 0.2 mm inside the trim. |
| `parkingyou-terminalsticker-druk-op-knop-<variant>.svg` | Editable artwork (mm units), live Ubuntu text with `data-variable` names, pictogram groups `picto-*`, `cut-contour` group. |
| `parkingyou-terminalsticker-druk-op-knop-<variant>-preview.png` | RGB preview. The magenta line is the cut line and does not print. |
| `parkingyou-terminalsticker-druk-op-knop-varianten.png` | All variants at the same scale. |

Rebuild: `python3 -I tools/build_sticker_druk_op_knop.py` (needs `reportlab`, `cairosvg`, `pymupdf`, `fonttools`, `Pillow`
and the Ubuntu fonts installed). Copy, sizes and positions are constants at the top of the script.

## Check before printing

* Size: measure the free space above the button on the zuil. The 60 mm width is a proposal, not measured on the terminal.
* Material and cut: same film and laminate as the September 2026 sheet. The printer may rename the spot colour
  (`CutContour` or `ThruCut`) to their own convention.
* Not registered in `applications/` or `applications.json`: those are generated from the print sources by `tools/build_print.py`.
