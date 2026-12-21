# Terminalsticker "Druk op knop voor parkeerticket", drukbestand

New terminal sticker (December 2026) for the inrijzuil: it goes above the ticket button, the arrow points down at the
button. It is not on the sheet `TerminalStickers_September2026.pdf`; it is built in the same language as that sheet:
white sticker, navy Ubuntu text 7.06 mm with the first line bold and the navy disc with the white arrow down
(`py-atom-icon-arrow-down-circle`) as on `py-app-sticker-terminal-bankpas-invoeren`, corner radius 3.59 mm.

| Variant | Copy | Trim | Page (3 mm bleed) |
|---|---|---|---|
| `nl` | Druk op knop / voor parkeerticket | 71.5 x 34.0 mm | 77.5 x 40.0 mm |
| `nl-en` | same plus "Press button for parking ticket" (italic 4.6 mm, as on druk 3 seconden) | 75.8 x 39.9 mm | 81.8 x 45.9 mm |

| File | What |
|---|---|
| `parkingyou-terminalsticker-druk-op-knop-<variant>.pdf` | Print file: DeviceCMYK, PY-Blauw 100/83/0/17, Ubuntu embedded, TrimBox and BleedBox set, cut line 0.25 pt in the spot colour `CutContour` (overprint), 0.2 mm inside the trim. |
| `parkingyou-terminalsticker-druk-op-knop-<variant>.svg` | Editable artwork (mm units), live Ubuntu text with `data-variable` names, `cut-contour` group. |
| `parkingyou-terminalsticker-druk-op-knop-<variant>-preview.png` | RGB preview. The magenta line is the cut line and does not print. |
| `parkingyou-terminalsticker-druk-op-knop-varianten.png` | Both variants at the same scale. |

Rebuild: `python3 -I tools/build_sticker_druk_op_knop.py` (needs `reportlab`, `cairosvg`, `pymupdf`, `fonttools`, `Pillow`
and the Ubuntu fonts installed). Copy, sizes and positions are constants at the top of the script.

## Check before printing

* Size: measure the free space above the button on the zuil. The widths (71.5 and 75.8 mm) follow from the text size of
  the bankpas sticker and are not measured on the terminal.
* Material and cut: same film and laminate as the September 2026 sheet. The printer may rename the spot colour
  (`CutContour` or `ThruCut`) to their own convention.
* Not registered in `applications/` or `applications.json`: those are generated from the print sources by `tools/build_print.py`.
