# Models of Early Computing Devices

**English** | [Русский](README.ru.md)

**Open online:** https://pavelbui.github.io/EarlyComputingDevicesModels/

Interactive models for the course "Introduction to Digital Technology". The interface is in English (default) and Russian.

Devices, in chronological order:

| Model | What you can do |
|---|---|
| Antikythera mechanism (2nd century BC) | set a date or turn the crank; front dials (Egyptian calendar, zodiac, Sun, Moon and its phase) and back dials (Metonic, Callippic, games, Saros with eclipses, Exeligmos); gear train diagram with the pin-and-slot mechanism |
| Roman hand abacus (1st–3rd centuries AD) | addition and subtraction with every step explained; Roman numeral notation; columns for ounces and fractions of an ounce (manual) |
| Suanpan (Chinese abacus) | addition and subtraction with the 5- and 10-complement rules, step by step |
| Napier's bones (1617) | multi-digit multiplication: laying out the rods, reading along the diagonals, adding the partial products |
| Slide rule (1620–1630s) | analog calculator: C/D, CI, A/B, K and L scales; drag the slide and cursor with the mouse; multiplication (with index switching), division, square, square root, cube, cube root, logarithm, 1/x; reading error |
| Pascaline (1642) | addition, subtraction (nines' complement), multiplication and division; carries, step log |
| Leibniz stepped reckoner (1672–1694) | all four operations: stepped drums with gears, crank forwards and backwards, multiplier dial, shifting the setting section; the quotient is written "on paper"; manual use |
| Jacquard loom (1801–1804) | a program on punched cards: one card = one row of the pattern, a hole = a lifted thread; 8 patterns, a squared-paper pattern editor, editing holes on cards, repeating the chain, the loom cycle step by step, binary view of the cards |
| Thomas arithmometer (1820–1851) | all four operations: sliders over stepped drums, add/subtract lever, one-way crank, lifting carriage, result-register knobs, revolution counter; manual use |
| Babbage's Difference Engine (1822–1849) | a table of a polynomial (up to degree 4) by the method of finite differences: 5 columns of figure wheels, carries, printing rows, a table of differences; manual use |
| Babbage's Analytical Engine (1834–1871, design) | computer architecture: Store (memory), Mill (processor), a program on punched cards with conditional jumps and loops; 6 programs (including n! and Euclid's GCD) |
| Odhner arithmometer (1873–1890) | all four operations: pinwheel levers, crank forwards and backwards, carriage shift, revolution counter, bell; manual use |
| Hollerith tabulating machine (1889–1890) | processing census data: punched cards, pantograph punch, a press with pins and mercury cups, 16 dial counters, an AND counter, a sorting box |
| Turing machine (1936) | a theoretical machine: tape, head, table of rules; 5 programs (binary +1, unary addition, parity, copy, "busy beaver"), table editor, step mode |
| Zuse Z1–Z3 (1936–1941) | binary floating-point numbers (22 bits), relays, a 64-word memory, a program punched on film; 5 programs of Z3 instructions, a number converter |
| ENIAC (1943–1945) | an electronic decimal machine: ring counters with neon lamps, accumulators, a program set up with cables and switches (plugboard, setup sheet); 5 programs, run time in milliseconds |
| EDSAC (1949) | the von Neumann architecture: program and data in one memory (mercury delay lines), the fetch–decode–execute cycle, program counter, accumulator; 6 programs in EDSAC orders (including a table of squares and a self-modifying program), an assembler, memory editing |

The gallery page has a **timeline** above the cards: devices by year, coloured by type (manual aids, analog, mechanical calculators, program-controlled machines, theory, electronic computers); click a device to jump to its card.
Every model page has an optional **Quiz** button: 5 questions with explanations (data in `devices/<id>/quiz.js`, engine in `assets/js/quiz.js`).

## Running

Online: https://pavelbui.github.io/EarlyComputingDevicesModels/ (GitHub Pages).

Locally: double-click `index.html` (Chrome or Edge). Nothing to install, no internet connection needed.
The chosen language is remembered and carried between pages. To open a page in Russian directly, add `?lang=ru` to the address.

## Structure

```
index.html                    device gallery and timeline
Images/                       photographs
assets/css/common.css         shared styles (gallery, timeline, dialogs, quiz)
assets/css/device.css         shared layout of model pages
assets/css/abacus.css         abacus styles
assets/js/i18n.js             language switching (EN/RU)
assets/js/quiz.js             "Check yourself" quiz on model pages
assets/js/common-strings.js   shared texts, gallery card texts, photo credits
assets/js/devices.js          list of gallery devices (with timeline years and type)
assets/js/ui.js               shared helpers: step log, step mode/pause, full screen, History dialog
assets/js/abacus-engine.js    shared abacus engine (rods, beads, animation)
assets/js/abacus-ops.js       abacus addition and subtraction algorithms
assets/js/abacus-app.js       shared abacus page: input, run, log, result
assets/js/abacus-strings.js   abacus texts
devices/antikythera/          Antikythera mechanism: astro.js (astronomy and cycles), dials.js (dials), gears.js (gears), app.js
devices/roman-abacus/         Roman abacus: roman.js (drawing, columns, Roman numerals)
devices/suanpan/              suanpan: suanpan.js
devices/napier/               Napier's bones: napier.js
devices/slide-rule/           slide rule: machine.js (scales and drawing), app.js (operations and page)
devices/pascaline/            Pascaline: machine.js, operations.js, app.js
devices/leibniz/              Leibniz stepped reckoner: machine.js (drawing and mechanics), app.js (algorithms and page)
devices/jacquard/             Jacquard loom: machine.js (drawing and loom cycle), app.js (patterns, editor, card chain and page)
devices/thomas/               Thomas arithmometer: machine.js (drawing and mechanics), app.js (algorithms and page)
devices/difference-engine/    Babbage's Difference Engine: machine.js (drawing and mechanics), app.js (algorithm and page)
devices/analytical-engine/    Babbage's Analytical Engine: machine.js (drawing and animation), app.js (card interpreter and page)
devices/odhner/               Odhner arithmometer: machine.js (drawing and mechanics), app.js (algorithms and page)
devices/hollerith/            Hollerith tabulator: machine.js (drawing and mechanics), app.js (deck, punch and page)
devices/turing/               Turing machine: machine.js (tape and drawing), app.js (programs and page)
devices/zuse/                 Zuse machines: z3float.js (number format and arithmetic), machine.js (drawing), app.js (programs and page)
devices/eniac/                ENIAC: machine.js (drawing, ring counters, cables), app.js (programs, plugboard and page)
devices/edsac/                EDSAC: machine.js (machine and drawing), app.js (programs, assembler and page)
```

Every device folder has `index.html`, `strings.js` (the page texts in both languages) and `quiz.js` (quiz questions).

Everything is plain HTML, CSS and JavaScript with no modules, no `fetch` and no external libraries, so the pages work straight from `file://`.

## Adding a new device

1. Create a folder `devices/<id>/` (copying a similar device is the easiest start).
2. Add the texts `dev.<id>.title`, `dev.<id>.inventor`, `dev.<id>.year`, `dev.<id>.desc` and the short timeline label `tl.<id>` to `assets/js/common-strings.js`.
3. Add an entry to `assets/js/devices.js` (with `from`, `to` and `kind` for the timeline), and the card appears in the gallery. If there is no photo yet, a placeholder is shown.
4. Optionally add `quiz.js` and load it together with `../../assets/js/quiz.js` at the end of the page to get a Quiz button.

All texts are given as `en` / `ru` pairs with `I18N.add({...})` and used in the markup with the `data-i18n="key"` attribute.

## Photographs

- Pascaline: David Monniaux, CC BY-SA 3.0, Wikimedia Commons.
- Antikythera mechanism: Marsyas, CC BY 2.5, Wikimedia Commons.
- Suanpan (`abak.jpg`), Napier's bones (`Napier_Bones.jpg`): source not established.
- Roman abacus (`Roman_abacus.jpg`): source not established.
- Slide rule (`Slide_rule.jpg`): photo by Aktron, CC BY 3.0, Wikimedia Commons (file Logaritmické_pravítko.jpg).
- Leibniz stepped reckoner (`Leibniz_Calculator.jpg`): Gottfried Wilhelm Leibniz Bibliothek – Niedersächsische Landesbibliothek, CC BY-SA 4.0, Wikimedia Commons (file Leibniz_Calculator.jpg).
- Jacquard loom (`Jacquard_loom.jpg`): National Museum of Scotland; photo by Stephencdickson, CC BY-SA 4.0, Wikimedia Commons (file A_Jacquard_loom_showing_information_punchcards,_National_Museum_of_Scotland.jpg).
- Thomas arithmometer (`Arithmometer_1860.JPG`): MKFI, public domain, Wikimedia Commons (file Arithmometer_1860.JPG).
- Babbage's Difference Engine (`Difference_Engine.jpg`): the machine at the Computer History Museum; photo by Allan J. Cronin, CC BY-SA 3.0, Wikimedia Commons (file Difference_engine.JPG).
- Analytical Engine (`Analytical_Engine.jpg`): trial model of part of the engine, Science Museum, London; photo by Bruno Barral (ByB), CC BY-SA 2.5, Wikimedia Commons (file AnalyticalMachine_Babbage_London.jpg).
- Odhner arithmometer (`Odhner.jpg`): FredN, CC BY-SA 4.0, Wikimedia Commons (file Original_Odhner.jpg).
- Hollerith tabulating machine (`Hollerith_tabulator.webp`): replica at the Computer History Museum; photo by Adam Schuster, CC BY 2.0, Wikimedia Commons (file HollerithMachine.CHM.jpg).
- Turing machine (`Turing_machine_model.webp`): model by Mike Davey; photo by Rocky Acosta, CC BY 3.0, Wikimedia Commons (file Turing_Machine_Model_Davey_2012.jpg).
- Zuse machines (`Zuse_Z1_replica.webp`): Z1 reconstruction, German Museum of Technology, Berlin; photo by Stahlkocher, CC BY-SA 3.0, Wikimedia Commons (file Zuse_Z1.jpg).
- ENIAC (`ENIAC.jpg`): U.S. Army photo, public domain, Wikimedia Commons (file Eniac.jpg).
- EDSAC (`EDSAC.jpg`): © Computer Laboratory, University of Cambridge, CC BY 2.0, Wikimedia Commons (file EDSAC_(2).jpg).
