# IOPET design rules (v3, 3.52.0)

This file is the source of truth for how IOPET looks, reads and moves. Every screen follows it,
whoever changes the code (any Claude chat, any person). If a change breaks a rule, change the rule
here first, with the reason.

It was written after studying 75 Brilliant screens and 4 screen recordings (Nov 2026) and
measuring IOPET's own 77 screens. Brilliant is the reference for quality, not a design to copy.

v3 (3.21.0, the owner's master directive) adds the rulebook in numbers (§1b), the states every part
has (§1c), and the check that keeps the app on the system (§10). 3.22.0 puts the shared parts of every
page on it: buttons, fields, lines, the press, touch areas, times and curves. 3.23.0 puts every space
on the grid. §11 says what is next.

## 0. FINAL: what the owner has locked (read this first)

The owner (18 Nov 2026): a change the owner has tested and marked **FINAL** is part of IOPET's identity for life.
It is never changed again: not by any chat, not by any person, not as a side effect of another change, unless the
owner asks for exactly that change. If it changes by mistake, it is put back as it was locked. More broadly, the
identity written in this file is followed strictly in every update, and nothing new is added to the look on one's
own initiative: an update does what was asked and nothing more.

Each entry below is checked on every pull request by `.github/scripts/check.js` (step 2d, "FINAL holds"). That reads the code; a locked
motion is also looked at in the browser under a finger, picture by picture (3.313.0: row 30 had gone from sight with its
code still there), and a motion locked later gets its look there too. To change
one (only when the owner asks for it), change the app, this table and the FINAL list in `check.js` together, and say so
in the pull request. `CLAUDE.md` (read by every Claude chat on this repo) points here.

| # | What is locked | The values | Since | Status |
|---|---|---|---|---|
| 1 | The words on every action button (`.btn` and all that build on it: primary, neutral, Check, Continue, Start; the secondary line buttons; Skip; Sign in `.au-go`; Sign out): one weight, a hair of space between the letters and one size, whatever the word's length (the rule is in §5, "The size of a button's word"), so a word on a button is read at a glance | `--fw-btn: 600`, `--ls-btn: .01em`, 16 px (`--fs-in`, set in one place: `.btn,.au-go,.sign-out`); no rule on a button sets another weight, spacing or size, and none cuts its word with "…". 3.313.0 (the owner, 24 Dec 2026): his pick, no. 4 of five drawn beside Brilliant's Keep learning. Before: 700 and .03em (3.295.7), 600 and .03em (3.33.1), the 800 face | 3.33.1, 3.295.7, 3.313.0 | **FINAL** (the owner, 18 Nov 2026; 700 at the owner's request, 22 Dec 2026; 600, .01em and the one size at the owner's request, 24 Dec 2026) Tried on the owner's phone and locked as in 3.313.0 (the owner, 25 Dec 2026). |
| 2 | Skip never calls louder than Check: its word is the ink at 75 % | `--ink-skip`: `rgba(242,242,242,.75)` dark, `rgba(20,20,20,.75)` light, on `.q-skip` (9.5:1 and 8.2:1). It was `--ink2` in 3.33.1; the owner chose 75 % out of 60 / 75 / 80 / 85 % in 3.33.3. 3.263.0 (the owner, 15 Dec 2026, as Brilliant): once Check is pressed, Skip greys with it (`--off`, `--ink-off`) and takes no tap | 3.33.1, 75 % in 3.33.3 | **FINAL** (the owner, 18 Nov 2026) |
| 3 | The words of a flat button (a line or a tint: Cancel, Sign out, Delete, a sheet's options, Continue with Google) at 88 % of their colour; on a button that stands on an edge (Start, Check, Continue, Save, Sign in) in their whole colour, black on a light face and white on a dark or a green one (3.313.0, the owner's pick no. 4). Skip has its own 75 % (row 2), in Training too; a button that cannot be pressed keeps the not-ready look | `--btn-ink: 88%`, one rule: `-webkit-text-fill-color: color-mix(in srgb, currentColor var(--btn-ink), transparent)` on `.btn:not([disabled]):not(.q-skip)`, `.au-go:not(.off)`, `.sign-out`; no other button rule sets a text fill. `--btn-ink: 100%` in one rule: `.btn-primary, .btn-neutral, .qr-go.ok, .qr-go.plain, .tr-check, .au-go, .sh-b.on, .trm-skip`. The word on its face: Continue 16.7 : 1 dark, 12.1 : 1 light, Start 9.1 : 1, the green Continue 1.6 / 1.8 : 1 (row 25). A browser without `color-mix` keeps every word whole. The owner chose 88 % in 3.33.3 | 3.33.3, 3.313.0 | **FINAL** (the owner, 18 Nov 2026; whole on an edge at the owner's request, 24 Dec 2026) Tried on the owner's phone and locked as in 3.313.0 (the owner, 25 Dec 2026). |
| 4 | The set's dots in practice (§12.17), in place of the bar and its count | One dot a question: the first answer right is `--win`. The green grows out of the dot (`::after` scale .15 → 1.08 → 1, `--t-dot` 460 ms, `--ease-dot` `cubic-bezier(.2,1.55,.36,1)`, from `--q-ans`; transform and opacity only). Wrong or skipped is `--ink3`, at once, no motion. The open question is `--line-2` in a faint thin ring (3.51.0, the owner, on Brilliant's): `--dot-ring` (`rgba(255,255,255,.05)` dark, `rgba(20,20,20,.04)` light, a step fainter than a dot not reached), 3 px out, 1.75 px wide (measured on the owner's phone: Brilliant's ring is as bright as its waiting dots and about 2.3 px; ours was the same at 2 px, so it is now a step fainter and thinner). Not reached is `--fill`. Dots are 12 px with 8 px gaps, smaller to fit; a set too long for them scrolls (12 px dots, the open one in the middle; 3.51.0, in place of thin pieces). A dot already answered is a button: it opens its question to look at again (the answer as checked, the explanation, "Back to question N"). The row is centred in a 44 px, 1fr, 44 px grid 3.72.0 (the owner, 27 Nov 2026): the dot under a finger grows (×1.45) and its number rises just over it (`.dot-lbl`: `--fs-lg`, 400, the dot's colour: green right, grey otherwise), each new dot felt softer the faster the thumb goes; a swipe on the question turns to the one before or after (back over the answered ones, forward to the open one). | 3.34.0, 3.34.2; ring, tap and scroll 3.51.0 | **FINAL** (the owner, 18 Nov 2026; ring, tap and scroll changed at the owner's request, 25 Nov 2026) |
| 5 | The practice X | **The Back arrow's twin** (3.307.1, the owner, 24 Dec 2026: "as bold as the arrow, built as the arrow, its edges as sharp, 100 % consistent, in one place to the pixel"): 30 px drawn, as the arrow; the arrow's own 2-unit line (2.5 px) and square ends; its four arms are each one of the arrow's fins (4.29 units), so the two are as tall as each other: 12.5 px (38 px on the owner's phone, as small as Brilliant's, 3.51.0). In `--ink`, alone at rest, its round of glass only under the finger (row 69, 3.337.0; until 3.334.0 a faint grey, `--ink-x`), centred on the dots' line, 12 px further left than the page's side; the place to tap 44 px. The paper's and Training's X are this one | 3.34.2; size 3.51.0; line, ends and size 3.307.1 | **FINAL** (the owner, 18 Nov 2026; size and line changed at the owner's request, 25 Nov and 24 Dec 2026, colour and glass 2 Jan 2027) |
| 6 | The question's words, in a set, a game, a paper and Review (`.q-text`, `.rv-q`): not bold, so Hindi's joined letters stay open and the question's own bold words stand out (§3) | `--fw-q: 450` (it was 700; 600 in 3.38.0, 400 in 3.38.2; the owner chose 450). Its Hindi is its own file, `noto-hi-450.woff2`: the 450 of the same Noto Sans 2.015 the other Hindi files are cut from, in its `@font-face` (the Devanagari range), cached by `sw.js`, waited for by the splash. The English, numbers and spaces in it use the 400 face's file (`pjs-500.woff2`), given again at 450 (3.39.0: until then they were drawn in the phone's own font, a bug); its bold words 700. No rule on `.q-text` / `.rv-q` sets another weight; every weight has both an English and a Hindi face | 3.38.3 | **FINAL** (the owner, 19 Nov 2026) Its Hindi, and every Hindi letter of the app, in Tiro Devanagari Hindi, one weight (3.145.0, FINAL, the owner, 6 Dec 2026). |
| 7 | The right option's mark (`.qz .opt-btn.correct .opt-mk`), as Brilliant's (3.55.0, the owner, on his recording of Brilliant): the disc in the same green as the right option's border and words (`--right-opt`, 3.56.0), its ✓ black on the dark look and white on the light; the ✓ is there at once and the disc fades in round it (nothing grows); 3.260.0, at the owner's request (14 Dec 2026): on the option the student chose, the disc, the border and its shadow fade in together, and only then the ✓ writes itself, the short stroke down and then the long one up (`q-tick`, `--t-tick` 140 ms, after `--q-mark` + `--t-fade`); a ✓ shown on an option not chosen is there at once as before | `background:var(--right-opt);color:var(--bg)` (`--right-opt`: `--right` `#2FEB64` dark, `--right-lip` `#18B348` light, as the border; `--bg` `#141414` dark since 3.324.0, the owner (`#1C1C1C` from 3.297.0), `#FFFFFF` light); the entrance `q-mk-in` (`from{background-color:transparent}`, `--t-fade` 200 ms, `--ease-std`, after `--q-mark`), the same for every option's mark and a game's ✗; the circle 24 px, the ✓ 14 px at stroke 3.2. Until 3.55.0: a white ✓ on the deeper green (`--right-lip`), popping in from nothing | 3.41.0, 3.42.0; colours and entrance 3.55.0 | **FINAL** (the owner, 20 Nov 2026; colours and entrance changed at the owner's request, 26 Nov 2026) 3.144.0, the owner: the disc 19 px (was 24), the Topics badge 22 px (was 28), each on the same centre. |
| 8 | The right answer's green (§2): Brilliant's green one step brighter, on the sheet, Continue (white words), the right option and a game's right answer, the XP | light: `--right` `#2DE060`, `--right-lip` `#18B348`, `--right-sheet` `#CFF8DB`, `--right-ink` `#0E7C3A`; dark: `#2FEB64`, `#25B84E` (3.313.0, one soft step under the face, row 26; it was `#1C9E42`), `#0E4520`, `#6CF294`; `--on-right` `#FFFFFF`; the rules `.qz .q-result.ok`, `.qz .qr-go.ok` (and `:active`, which from 3.253.0, at the owner's request, 14 Dec 2026, sits fully on its edge: `box-shadow:0 0 0`), `.gm .ok`, `.qz .fb-xp` as they are. **The right option** (3.56.0, the owner, Brilliant's: its border and its words in one green, the mark too): `.qz .opt-btn.correct` `border-color`, `box-shadow` and `color` in `--right-opt`, which is `--right` on the dark look (`#2FEB64`, the words 7.0 : 1 on the sheet green) and `--right-lip` on the light (`#18B348`, Brilliant's own light green `#14B440` measured; `--right` would leave the words at 1.5 : 1, `--right-lip` gives 2.4 : 1, Brilliant's 2.5 : 1); 3.155.0 (the owner, 7 Dec 2026): on the light look too it is `--right` (`#2DE060`, Continue's green), softer and still bright, its border and mark; 3.155.1 (the owner's pick, B): the words stay `--right-lip` by day (`--right-opt-ink`, 2.4 : 1), `--right` at night 3.83.0 (the owner, 28 Nov 2026, on Brilliant's): the right option's inside (and a game's right answer) is `--right-opt-bg`, at night a deep green #0A2914 darker than the sheet, so the bright green border and words stand apart from the sheet below; by day the same idea the other way, a near-white green #EFFCF3, lighter than the sheet (#CFF8DB). | 3.42.0; the right option 3.56.0 | **FINAL** (the owner, 20 Nov 2026; the right option changed at the owner's request, 26 Nov 2026; Continue's edge at night with the owner's pick no. 4, 24 Dec 2026) |
| 9 | The full paper in the quiz's look (§12.21) 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): the options' line 2 px in `--edge` (row 11). | The question and its options as in a set (`.page.practice.qz.paper`: no card, no part line, no (1)–(4), the chosen one in Check's charcoal, 3.168.0). One dot a question in a row that scrolls (`.p-dots`): 12 px dots on a 24 px step, a 44 px place to tap that opens the question; answered `--primary`, not answered `--fill`, the open one ringed (`--line-2` in a faint thin ring of `--dot-ring`, 1.75 px; 3.51.0) and brought to the middle; no bar, no "5/90", no grid. The time (`.p-timer`): no capsule, `--fs-xl` bold, the ink at 65 %, centred on the X's line; a changed figure turns over (old down, new from above, `--t-pop`), simply replaced with motion off. At the bottom Skip and Next (Next in Check's place and look, not ready until a choice; Skip leaves no answer, its dot grey); no Previous. From 3.224.0 (the owner, 13 Dec 2026): Submit in Skip's place and look, a little wider (112 px), on every question; it brings the Submit sheet, and a dot or a swipe goes back to a question. After the last question, and from then on after any, the Submit sheet (`.q-result.p-end`, `--miss-sheet`): "N not answered" and one big Submit (`.qr-go.plain`) that opens the result at once On a lying tablet (3.58.0, the owner): the dots across the top, the question on the left, the options on the right with Skip and Next right under them (§12.24) 3.72.0 (the owner, 27 Nov 2026): the same number over the dot under a finger (the flame for an answered question, grey otherwise), and a swipe turns to any question before or after. | 3.50.0; a lying tablet 3.58.0 | **FINAL** (the owner, 25 Nov 2026; a lying tablet added at the owner's request, 26 Nov 2026) |
| 10 | A set's Skip and Check stay pinned at the bottom while the page scrolls, with no panel: only the two buttons take room (§12.19; the owner, his phone: the keys' last row looked cut) | The row `.qz>.q-dock` is `position: sticky; bottom: 0` and, without its result sheet, `background: transparent; pointer-events: none` (the buttons `pointer-events: auto`), so nothing else down there covers the question or its answers and a tap between or above the buttons reaches the page. A long question passes behind the two buttons while it scrolls; at the end of the scroll the row rests after the last answer, so nothing stays hidden. Choosing does not scroll the page (`showCheck` stands still while the row is pinned). A paper keeps its row in the page's flow (row 9, `.qz.paper>.q-dock:not(.res){position:static}`) On a lying tablet (3.58.0, the owner): Skip and Check stand right under the answers on the right (§12.24) | 3.54.0; a lying tablet 3.58.0 | **FINAL** (the owner, 26 Nov 2026; a lying tablet added at the owner's request, 26 Nov 2026) |
| 11 | An option answers in colour only, as Brilliant's (§7; the owner, on his recording of Brilliant: "no extra animation, just like Brilliant") 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): an option's and a typed answer's line is 2 px (`--bw-opt` = `--bw-edge`; it was 1.6), in every state. | Chosen: border and words in Check's charcoal, and the other options step back to 65 % opacity over `--t-state` until Check (`.qz .opts.held-o`, practice and paper alike; 3.240.0, at the owner's request, 14 Dec 2026, as a piece in hand stands out in Training) (`.qz .opt-btn.sel`: `--neutral` border, `--off` inside, `color:var(--neutral)`; 3.168.0, the owner, 9 Dec 2026: a student took the flame for "wrong", so the choice wears the Check button's own colour, a typed answer and a picked game piece too; it was the flame, `--primary` on `--done-bg`), reached by `q-sel` (colours only, `--t-state`); 3.169.0 (the owner, 9 Dec 2026, on Brilliant's): an option's line and a typed answer's is `--bw-opt` (1.6 px, 20 % under the 2 px edge), drawn inside (`box-shadow:inset`, `border-width:0`, the 2 px given to the padding) and the same thickness in every state, plain, chosen, right and wrong: only its colour changes, and nothing in the box ever moves; until then the chosen border was one step thinner, `--bw` (1 px, from 2; 3.167.0, the owner, 9 Dec 2026: only the colour answers the tap, the words never move: the border was `--bw-ctl` 1.5 px, which a phone drew as 1 px and moved the words 1 px, so the chosen option's padding takes back the pixel the border gives), and a typed answer (`.gm-field.has`) the same, its figures in the flame too (3.69.0, the owner, 27 Nov 2026: the thinner border is felt as the answer to the tap); a drawn option answers the same way: its lines take the option's colour, the flame chosen, the green right (`.fig{color:inherit}`, `stroke:currentColor`; 3.81.0, FINAL, the owner, 28 Nov 2026); nothing swells on the tap (no `pop()` on a set's or a paper's pick) or shrinks on press (`.qz .opt-btn:active{transform:none}`). Right: border, words and mark in one green (`--right-opt`, rows 7 and 8), reached by `q-ok` from the flame (colours only, `--t-fade`); no spring, no ring of light, no sparks (no `::before` / `::after` on it). Wrong, a first miss or the last answer: it fades (`.wrong`, `.out`: opacity .4, `--edge`, `--surface`), reached by `q-bad` from the flame (colours only); no red, no shake; its ✕ on a disc the colour of its own border (`--edge`), the ✕ in the page's colour (`--bg`: white on the light look; 3.59.0, the owner; it was `--ink3`). After a second miss: both wrong ones faded, the right one shown, "Not quite" and a neutral Continue. A game's pieces: colours only (no swell, no spring, no shake)  3.170.0: the same 1.6px ring on every tap piece (keypad keys, letter tiles, cards), chosen card in charcoal. From 3.192.0 (the owner, 11 Dec 2026): the chosen line has Continue's shadow (`0 1px 2px` at 20 %) inside and outside, and its words carry `--word-shadow`. From 3.193.0 (the owner, 11 Dec 2026): the right and the wrong option (and a game field marked right or wrong) carry the same shadow. From 3.194.0: the faded wrong pick has no shadow (line or words); the chosen, the right, the other wrong options and game fields keep it. FINAL (the owner, 11 Dec 2026). From 3.205.0 (the owner, 12 Dec 2026, correcting which pick goes without it): only a try-again miss has no shadow (line or words): the first miss under the Try-again sheet (`.qz.q-try .opts .opt-btn.wrong`, a game field `.qz.q-try .gm .gm-field.bad`) and the same pick once Try again is tapped and on the result (`.out`). The chosen, the right and the last, fully wrong pick (`.wrong` outside `.q-try`, a game field marked wrong at the end) keep it. | 3.56.0, 3.57.0; the ✕'s colour 3.59.0 | **FINAL** (the owner, 26 Nov 2026; the ✕'s colour changed at the owner's request, 26 Nov 2026; the chosen border 1 px with the words still, 3.167.0, FINAL (9 Dec 2026)) | 3.103.0 (the owner): a first miss is one more chance, not a fault: until the last answer, the answer tried (an option, or a game's piece) keeps its plain look with its border in the Try-again sheet's colour (`--try-sheet`) and its cross on a disc of that colour, the cross in the page's own colour (`--bg`) (3.104.0); only a last wrong answer is grey with its cross.; 3.216.0 (the owner, 12 Dec 2026): a second wrong answer is drawn as the first, a plain thin line with no shadow on its border or words (every wrong answer; a game's wrong field too) |
| 12 | A question's keys, typed answer, short options and letter tiles as big as Brilliant's (§12.23; the owner: "not so big they take the room and the attention, not so small they are not read") 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): the typed answer's line, the keys' and the letters' are 2 px (they were 1.6). | **3.317.0 (the owner, 25 Dec 2026: "in every question the keyboard's length, its keys' length and its working must be 100 % the same"; "the typing was faster, how did it become slow?"): ONE keypad for every question, figures and letters alike (`gPadHtml`, `gKeyHtml`, `ACTIONS.gk`): five columns, room for two rows, the same pad, the same keys (34 px tall) and Delete in the same place whatever is typed; a question that needs . or − has it beside Delete, as big as Delete (42 × 32); a word of four or five letters fills the first row and the pad keeps its height. A key goes down at once and comes up as its own finger lifts, home in 40 ms (`--t-key`; down for 50 ms at least, `PAD_MIN`), each of two thumbs its own key (`padHeld`); `.prs` alone says that a key is down, never `:active`, which a phone keeps on for 150 ms after the finger has gone (that was the slowness: a key was home 199 ms after a tap, now 33). Its face alone moves, on its own layer (`.kf`), so no key is painted while it moves. Every key types in place, a word's letters and the second try too: only the box changes. Measured under a finger in the browser, in every course (`check.js`, "the keypad under a finger"). What follows is how it came to be; where it differs, this holds.** 3.263.0 (the owner, 15 Dec 2026, Brilliant's keypad, "make the text, keys, panel and answer bar smaller"): the keys on a panel (`--kp-pad`; blue-grey until 3.264.14, black and white since, at the owner's request, 15 Dec 2026, radius 16, padding 12/12/14), each key 36 px tall, `--fs-in` (16 px) at 600, radius 9, a 3 px lip (`--kp-key` / `--kp-lip`), pressed 3 px down; Delete on the top row (42 × 32, `--kp-key2`), no arrows (one box); five columns (until 3.317.0 a sixth, with a tall key, when the question needs − in blue, `--kp-bkey`, or .: every other key was narrower there); the typed answer a card 68 px tall (radius 16) with a small box (38 px tall, at least 46 px wide, radius 9, 18 px) ringed in `--kp-blue` while typing, the caret 2 × 20 px; a word's letters the same keys, its places small boxes (34 × 38) in the same card, the next one ringed blue; 3.263.2 (the owner, Brilliant measured again): a key 34 px tall, its corners 6 px (`--r-key`), and it types the moment it is touched; the box starts narrow (24 px) and grows with the number; only the box speaks: blue while typing, a miss strikes the number out and sets it to the box's left with the box empty and yellow (`--gold-fill`) for the second try, right turns the box green (`--right`), and nothing else changes (no card colour, no mark); 3.263.3: a word's letters the same (a wrong letter struck in a yellow box on the miss, the places to fill again yellow, right green, no fill, no mark); each key and letter tap its own short soft tock (`sfx('key')`, made here, with motion on or off); (until 3.263.0: a key 48 px at `--fs-lg`, the answer `--fs-xl` in 56 px, the caret 24 px, a tile `--fs-xl` at 700); four short options (`.opts.grid.short .opt-btn`) `--fs-lg`; a letter tile (`.gm-tile`) `--fs-xl` at 700. Measured at 1080 px wide: a key's figure 33 px (Brilliant 34), the typed answer 40 px (one step over the keys), a short option 33 px (Brilliant 35). The question (row 6) unchanged 3.158.0 (the owner, 7 Dec 2026, Brilliant measured on his phone: an option 60 dp, a capital 11.7 dp): an option 60 px tall, its words 16 px (`--fs-in`) ; 3.264.5 (the owner, 15 Dec 2026, Brilliant's keypad beside ours): no caret, only the box; the box and a word's places 4 px corners (`--r-box`), the answer card 10 px (`--r-ans`); a key types the moment it is touched (not when the finger lifts); 3.264.6: a 2 px lip (Brilliant measured), the key down while the finger is on it and up as it lifts, no glide; 3.264.8: down and back in 60 ms each (`--t-key`), as Brilliant's (3.276.0: down at once; 3.317.0: back in 40); 3.264.9: two keys at once both type (the keypad takes no gesture); 3.264.10 (the owner, Brilliant's keypad beside ours): a key's corners 4 px (`--r-key`), the panel's 12 px (`--r-sm`); 3.264.11: Delete's icon with sharp corners and square line ends; 3.264.7: a key changes only the number in the box (nothing redrawn, nothing flies) | 3.53.0; the typed answer's weight 3.61.0; the keypad 3.263.0, one in every question 3.317.0 | **FINAL** (the owner, 26 Nov 2026; the typed answer's weight changed at the owner's request, 27 Nov 2026; the keypad changed at the owner's request, 15 Dec 2026, and again 15 Dec 2026: caret, corners, touch; one keypad in every question, quicker, at the owner's request, and locked again, 25 Dec 2026) |
| 13 | The result's Why? is a ? circle right after Correct! / Not quite, so it reads as about the answer (the owner: "the Why change is perfect") | `.qz .qr-why`: a 32 px circle, 12 px after the word, the ? at `--fs-lg`, `--ink` (`--right-ink` on a right answer), 44 px to touch (`:after` 6 px out); named "Why? Show the explanation" for a screen reader. 3.337.0 (the owner, 2 Jan 2027): its circle is the glass of row 69 (`--lg`) | 3.62.0, 3.337.0 | FINAL, the owner, 27 Nov 2026; the glass at the owner's request, 2 Jan 2027 |
| 14 | While the explanation is open, only the explanation (the owner: "the whole focus on the explanation") | The result word, the ? and the flag step aside (`.qz:not(.peek) .q-result.open .qr-head{display:none}`); Continue stays, the phone's Back closes it. Everything behind the sheet is blurred and half as loud, takes no taps: since 3.97.0 (the owner: the letters flicked) by one veil under the sheet, `--veil` (the ground at 50 %) with `backdrop-filter:blur(5.2px) saturate(.5)`, which only fades in and out (as iOS does), the question itself never re-drawn; 3.293.0 (the owner, 21 Dec 2026, on iOS, ChatGPT and Snapseed: a blurred layer faded in makes the letters glow, a sharp page and a soft halo at once): the veil no longer fades; its blur grows from 0 to 5.2 px, its dulling (saturate 1 to .5) and its tint (`--veil-c` at 0 to 50 %) with it, on the same curve, so the page truly goes out of focus step by step (`--vo` 0 to 1); the same look as 3.70.0's `filter:blur(5.2px) saturate(.5); opacity:.5` (blur 52 %, dull 50 %, chosen by the owner from demos); it comes and goes over `--t-sheet` on `--ease-sheet`, the sheet's own curve, and at once with reduce motion 3.73.0 (the owner, 27 Nov 2026): an answered question looked at again (the peek) no longer opens its reason by itself; its ? answers once (3.74.0, the owner's own motion): the circle grows to 1.15 as iOS does and holds, and as it nears its size the ? swings like a pendulum (−14°, 11°, −7°, 3°, hung from its top), then both settle in 860 ms; 3.76.0 (the owner, 28 Nov 2026): on every result sheet (the open question and the peek) the motion comes again every 1.51 s (3.77.0, the owner: the rest 650 ms, so a child sees it before leaving; `--t-hint` 1510 ms: 860 ms of motion, then 650 ms of rest; after `--t-sheet`) until the reason is opened once (`whySeen`), the first three swings felt as a light knock (`qHintFelt`, 8 ms); none with reduce motion (3.76.0, 3.77.0 FINAL, the owner, 28 Nov 2026), and the reason opens on the same sheet with the same blur. A tap beside an open reason folds it (the peek too), and the phone's Back folds it first. | 3.63.0, 3.70.0 | FINAL, the owner, 27 Nov 2026; the peek and its ? (3.73.0, 3.74.0) at the owner's request, FINAL 27 Nov 2026 |
| 15 | A reason's figures at the size they need (explanation and Review answers, so the papers' solutions too) | A drawing at 60 % (`zoom:.6`), a figure of numbers at 80 %; a small drawing (box of 120 px or less, `fig-sm`) at 150 % (option C, the owner), its box cut to the drawing +6 px (`figHtml(…, true)`). Coloured parts: `--hl1..4` tint and `--hl1-e..4-e` edge, dark #FFD60A #38BDF8 #F472B6 #4ADE80 (edge the same), light #FACC15 #38BDF8 #F472B6 #4ADE80 with edges #CA8A04 #0284C7 #DB2777 #16A34A; since 3.100.0 (the owner: the yellow hid the drawing on the green sheet) the tint at 16 % in both and the edge 2.5 (was 75 % / 60 %, edge 1.5); lines 1.25. The hues stay those the explanations name (yellow, blue, pink, green) | 3.64.0–3.67.0 | FINAL, the owner, 27 Nov 2026 |
| 16 | Clean figure lines (the owner: "a small mismatch makes it look cheap") | Every dashed line by `kLine`: about one dash per 7 units, `pathLength` set, `stroke-dasharray:.55 .45; stroke-dashoffset:-.225`, so it starts and ends with half a gap and crossings fall in a gap. A figure is drawn in layers: tint, dashes, lines, then a coloured part's edge (`fv-ho`) and dots, then words; no dash lies over a line | 3.68.0 | FINAL, the owner, 27 Nov 2026 |
| 17 | The practice X, its dots and every Back on one line, so nothing jumps from page to page | All centres 40 px down: `.qz:not(.paper)>.q-header{position:relative;top:-6px}` (the X stays on the dots' line, row 5); `.icon-btn[data-act=back]` (and the paper's X, the end page's home) `top:-6px`; a titled header `margin-top:-6px`. The top-left mark stands at 12,18 From 3.198.0 (the owner, 11 Dec 2026): the X and the dots are the top bar of every quiz and paper. They are pinned while the page scrolls, on the page colour, with the Topics subjects row's shade under them (`--bar-shade`). The centre is still 40 px down. From 3.199.0 (the owner, as Brilliant's): the X and the dots are 16 px higher, centred 24 px down, and the bar's line moves up with them. Back buttons stay where they were. From 3.200.0 (the owner): no line or shade under the bar. It is still pinned on the page colour, so what scrolls goes under it. From 3.307.1 (the owner, 24 Dec 2026: "the X and the arrow in one place, not one pixel off"): the same place to the screen's own pixel on every phone (the bar's 2 px above are padding, not a line, which a phone cuts to whole pixels), and Training's X and dots stand there too. From 3.334.0 (the owner, 2 Jan 2027: every patch exactly as the cover's): this whole line, the marks, the dots and a page's name, is 10 px lower, 34 px down, where the cover's Back stands, so the patch has 12 px over it and on its left; what is under the line has not moved | 3.71.0, 3.334.0 | FINAL, the owner, 27 Nov 2026; the line lower at the owner's request, 2 Jan 2027 |
| 18 | The dot under a finger answers it, in a set and a paper (rows 4 and 9) | It grows ×1.45 and its number rises just over it (`.dot-lbl`: `--fs-lg`, 400, tabular figures; `--win` right, `--primary` answered in a paper, `--ink3` otherwise), gliding from dot to dot; each new dot is felt 12 / 7 / 3 ms as the thumb speeds up, none past about 25 dots a second. 3.291.2 (the owner, 21 Dec 2026: in a set the dots are the top bar and the number went off the screen): where there is no room over the dot (above the phone's own bar), the number comes 12 px under the row instead, set 40 px to one side so the thumb does not hide it: ahead of the finger as it slides (a turn of 8 px or more), at first towards the middle of the screen; kept 16 px inside the screen. A paper's row, with room over it, keeps it over its dot | 3.72.0, 3.291.2 | FINAL, the owner, 27 Nov 2026; changed at the owner's request, 21 Dec 2026 (3.291.2) |
| 19 | A swipe turns the question | 3.260.0 (the owner): in every Training too, a swipe goes to the level before or after (as far as its dots reach), starting off the pieces (a piece is dragged). Left the next, right the one before: a set back over the answered ones and forward to the open one only, a paper anywhere; the question follows the thumb and turns or settles on `--t-sheet`/`--ease-sheet`, past an end it gives 25 %; up and down stay the page's (`.page.qz{touch-action:pan-y}`); off over a game and while a reason is open; the end of a swipe is not a tap | 3.72.0 | FINAL, the owner, 27 Nov 2026 | 3.105.0 (FINAL, the owner, 3 Dec 2026): anywhere on the question, a game included: a move more sideways than up or down is the swipe's (a card's drag lets go), up and down stays a card's (the swipe lets go).
| 20 | Every result sheet the same, so only the ? moves between questions | The word takes the room of the widest, Not quite (`.qz .qr-head .fb-title{min-width:4.65em}`), so the ? stands in one place; the head is 44 px with or without the flag (`.qr-head{min-height:44px}`), so every sheet has one height | 3.75.0 | FINAL, the owner, 27 Nov 2026 |
| 21 | One more try has its own sheet (the owner, on Brilliant's) | The first wrong answer's sheet (`.qz .q-result.bad.try`): by day Brilliant's light yellow `--try-sheet` #FAE29F with dark words (#141414; Try again #5C5C5C); at night a deep amber #3A3218 with yellow words (#FFDB70; Try again #D8C79A). Try again is words, not a button (`.qr-try`, `--fs-2xl` 700), where its button was and 6 px higher, keeping the sheet's height; it comes in bright white and settles into its colour (`q-try`, `--t-sheet`, after `--q-show`), with no box. The student taps an option again: it is chosen at once (`sel sel-in`, the select knock) while the sheet goes down, and Check is ready. 3.150.0 (the owner): the sheet is 31% lower, 108 px (8 above the words, Not quite 44, 4, Try again 40, 12 below), so it stays clear of the options and no one takes it for a place to tap | 3.78.0, 3.79.0, 3.80.0, 3.150.0 | FINAL, the owner, 28 Nov 2026; 3.150.0 FINAL, the owner, 7 Dec 2026 |
| 22 | The Topics path, every course (3.84.0 to 3.95.1, FINAL, the owner, 29 Nov 2026; 3.122.0 to 3.133.0, FINAL, the owner, 5 Dec 2026; 3.135.0 to 3.138.0, FINAL, the owner, 5 Dec 2026; the ticks and wrong crosses, 3.141.0 to 3.142.0, FINAL, the owner, 6 Dec 2026; the bigger panel words, 3.139.0, FINAL, the owner, 6 Dec 2026; a panel's line 2 px with no inner .34 px line, the tick's disc 20 px and 8 px from the corner, as Brilliant's (3.146.0, the owner, 6 Dec 2026); panels 112 px tall as Brilliant's (3.147.0, the owner, 6 Dec 2026)) 3.156.0 (the owner, on Brilliant's): a done panel's mark is in the panel's border colour (`--primary`), its tick 3.1 wide (was 2.8) 3.157.0 (the owner, on Brilliant's course header): one header in every course: the exam in a small grey line (`.mh-kick`, 14 px caps; NMMS Bihar still opens how the tests work), 16 px down the name (`.mh-title`, 24 px), 8 px down a plain grey line (`.mh-desc`, 16 px, as written), the picture 64 px at the right in the middle of the two 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): a panel's line and lip are `--edge` (#363636 at night, it was #333333); a subject tile's line exactly 2 px (it was 2.34). | Panels as tall as Brilliant's (`min-height:104px`, 16 px corners, 24 px apart), a 1.5 px line all round and a 4 px lip in the line's colour (the flame's on the chapter on the go); a press goes down 4 px over the lip. One 3.3 px line behind them in `--pn-line`, softened `blur(.5px)`. The English label on top in capitals, 11 px, 800, at 80 %; the Hindi name 4 px under it, 17 px, 600; the bar down by the bottom. A passed chapter: lighter words, its picture at 45 %, no bar, a small grey tick in the corner. A locked chapter is built as the others; its lock and faded picture say it. The chapter on the go: `--path-on` (#241B0E at night). | 3.106.0 (the owner, 3 Dec 2026): the chapter on the go is a plain panel, its colour only in its picture and its bar; a passed chapter's ground barely warmed (`--path-done`, #FFFAF3 by day, #1B1812 at night) with its tick in the corner; a locked chapter's picture in black and white (`grayscale(1)`). 3.107.0 (the owner, 3 Dec 2026): a passed chapter is no longer faded (its picture whole, its name `--ink` at the slim 450), its thin border and its lip in the bar's own colour (`--primary`). 3.108.0 (the owner): the tick 20 px, 8 px from the top and right. 3.109.0 (the owner): the path in the order of the student's own work: passed chapters first (in the syllabus' order), then those on the go, the nearest to done first, then the rest (to start, locked, coming) in the syllabus' order; every course (FINAL, the owner, 3 Dec 2026). 3.110.0 (the owner): the mock papers' panel is the path's first stop, joined to it (never re-ordered), with a small New capsule in its top-right corner (20 px high, the right answer's sheet green `--right-sheet`, the buttons' letters `--fw-btn`/`--ls-btn`, ink `--new-ink`: white at night, the sheet's deep green by day); locked, its picture is black and white. 3.111.0 (the owner, 3 Dec 2026): the words in the panel's middle (`justify-content:center`); with a bar, label, name and bar rise together, the bar 24 px under the name; the Hindi name 8 px under the label (was 4), the pair less crowded. 3.112.0 (the owner, 3 Dec 2026): the path's line sharp again, no blur, 3 px (the softened 3.3 px line undone). 3.113.0 (the owner, 3 Dec 2026, his drawing): a locked chapter shows no picture of its own and no corner lock; in the picture's place a lock as big as a picture (56 px, `.lk-big`): a half-round ring and a plain body with smooth sides, the keyhole and the ring's inside cut through to the panel, in `--pn-line`, almost lost in the panel; two thin orange (`--primary`) stripes run across it once a second, forever (none with Reduce animations or the phone's reduce-motion). 3.114.0 (the owner, 3 Dec 2026): the mock papers' panel, when locked, shows the same lock in place of its papers picture (its New capsule stays) 3.121.0 (the owner, 4 Dec 2026): the English name is now Title Case, Inter 700 (`IOPET Label`), `--fs-md`, grey `--ink3` at full opacity, with 12 px down to the Hindi name (was CAPS 11 px, 800, .8 opacity, 8 px). 3.122.0 (the owner, 4 Dec 2026, his zoom): the lip is the panel's own border (1.5 px round, 5.5 px at the foot, the bottom corners 16 x 20 px outside so the inside is a true 14.5 px circle): the thin line grows into the lip with no step; the panel 108 px, 20 px apart (looks as before); a press: the foot 1.5 px and down 4 px, the panels below still; a passed panel's line as thick as the others (its inner .34 px line in `--primary`); FINAL, the owner, 4 Dec 2026. 3.123.0 (the owner, 4 Dec 2026): the English name in capitals again, `--fs-cap` (12, 20 % smaller) with `--ls-cap` between the letters, the Hindi name 8 px under it (was 12). 3.124.0 (the owner, 4 Dec 2026): the label one step heavier (Inter 800, its own Latin file `inter-800.woff2`) and 20 % fainter (opacity .8). 3.125.0 (the owner, 4 Dec 2026): the Hindi name 6 px under the label (was 8). 3.126.0 (the owner, 5 Dec 2026, Brilliant measured): the subject's glow under the bar is full for about 55 px and gone about 100 px down (`--done-bg` 196 px to `--bg` 266 px; was 124 to 356), so it no longer spreads over the panels; FINAL, the owner, 5 Dec 2026. 3.127.0 (the owner, 5 Dec 2026, his recording against Brilliant): a press is instant (no transition on its move, lip or gap); the pressed panel is exactly 4 px shorter whatever its words (`min-height:104px` with the 1.5 px foot) and the next panel's gap 4 px wider (`margin-top:24px`), so nothing below ever moves (a taller panel used to pull the one under it up). 3.128.0 (the owner, 5 Dec 2026, Brilliant measured on his phone): a 2 px line all round, a 6 px lip (2 px when pressed), 16 px corners top and bottom alike; this replaces the 1.5 px line and the 20 px foot corners of 3.122.0. 3.129.0 (the owner, 5 Dec 2026, Brilliant measured): over the path, the English name in small spaced capitals as on the panels, the subject's name 20 px, the bar's names 15 px. 3.130.0 (the owner, 5 Dec 2026): a subject tile not yet open has a very light line (`--off`). 3.131.0 (the owner, 5 Dec 2026): subject tiles with 16 px corners and 14 px names; the open subject in a passed panel's colour and ground, its line as thick as the others' (2 px, 3.132.0); no top fade over the pinned bar; the line under the open subject 3 px (was 4 px). 3.133.0 (the owner, 5 Dec 2026): the panel's English name back in Title Case, 15 px, letters as close as the Hindi name's (`--ls-lg`), 5 px over it, Inter 700 at 80 % (800 read too bold at 15 px). 3.134.0 (a trial) showed only the Hindi name; 3.135.0 (the owner, 5 Dec 2026) brings the English name back, in the Hindi name's ink at 25 % (75 % less contrast). 3.163.0 (the owner, 8 Dec 2026): that was a bug, not a design: 25 % ink is 1.7 : 1 on a white panel and 2.1 : 1 on a dark one, below the 3 : 1 even large text needs. The English name is now `--ink3` at full strength (5.4 : 1 in light, 5.7 : 1 in dark), on every panel of every course. 3.292.0 (the owner, 21 Dec 2026, at the owner's request, told first that it reads about 1.3 : 1 in light and 1.5 : 1 in dark): the English name on every panel, locked or open, the Mock papers panel's label too, is in the panel's own line grey (`--pn-line`: `--edge` #E5E5E5 by day, #333333 at night), as faint as the line round it; the Hindi name (and the Mock papers panel's name) keeps its ink. 3.295.6 (the owner, 22 Dec 2026: almost lost in the panel): the English name 25 % more contrast, a quarter of the way from `--pn-line` to `--ink` (`--pn-en`: #636363 at night, about 2.9 : 1 on #1C1C1C, 3.1 : 1 on #141414 since 3.324.0; #B1B1B1 by day, about 2.1 : 1 on white). 3.136.0 (the owner, 5 Dec 2026): the panel's words 20 % smaller (Hindi 14 px, English 12 px, the Mock papers name 12 px), in the same place; a passed chapter's Hindi name stays 600, no longer slimmed. 3.137.0 (the owner): 20 % read too small; the words 10 % smaller instead (Hindi 15 px, English 13 px, the Mock papers name 13 px). 3.138.0 (the owner): the words 12 px further from the picture (28 px), so the picture breathes. 3.139.0 (the owner): Hindi and English both 5 % bigger (15.75 px and 13.65 px, the Mock papers name too). 3.141.0 (the owner): the passed tick drawn as Brilliant's, measured from his picture: flat-cut ends and a sharp elbow, 2.8 wide (no round ends). 3.142.0 (the owner): every tick in the app and every wrong answer's cross drawn the same way, flat-cut ends and a sharp elbow (li check, li wrong, the ring's tick, the celebration badge). **3.318.0 (changed at the owner's request, 25 Dec 2026, his pick of three ways, "as Brilliant's"): the press.** A panel is two layers: its lip lies still and its face (`.chp-f`) goes 4 px down over it and comes back on the quick spring (200 ms, most of it in the first 100), a locked one too. Nothing else answers: no light, no ring, no colour, and nothing round it moves. The page opens 110 ms after a quick tap, at once after a finger that rested (it was 170). This replaces the instant press of 3.127.0 and the light and the ring of 3.177.0 and 3.9.1. The look at rest is as it was, but the inner corners at the foot are the true circle of the top ones. The stripes over the locks look the same, but only those in view run, and nothing is painted for them. The tile of a subject and its line: §12, Courses. |
| 23 | A wrong answer in two meanings, options and games alike (3.102.0 to 3.104.0, FINAL, the owner, 3 Dec 2026) 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): a tried answer's line is 2 px, in its colours as before. | A first miss is one more chance, not a fault: until the last answer (`.qz.q-try`), the answer tried (an option, or a game's piece) keeps its plain look (`--surface`, words `--ink`) with its border in the Try-again sheet's colour (`--try-sheet`) and its cross on a disc of that colour, the cross in the page's own colour (`--bg`). A last wrong answer is grey and faded (40 %, `--edge` border) with its cross on an `--edge` disc, as an option's (FINAL 11); a game's piece is never red. 3.143.0 (the owner, 6 Dec 2026): the first miss keeps the Try-again colour only for 1 s, then fades to the grey of any wrong answer (`q-try-out`, `q-try-mk`, `--t-fade` after 1 s); drawn again it is grey at once; with motion reduced it is grey at once. |
| 24 | Documents are read for long (the owner) | In every document page (Terms, Privacy, `docPage`) the part headings (`.doc-h`) are Times New Roman Bold, `'IOPET Times'` (Tinos Bold, `tinos-700.woff2`, where the phone has no Times); all the words of the text (`.doc-p`) are Roboto Slab 400 (`rs-400.woff2`), a heading's first paragraph 28 px below it. 3.151.0: Help's questions (`.faq-q`) are in the same Times, its answers (`.faq-a`) in Roboto Slab 400 | 3.148.0, 3.149.0, 3.151.0 | FINAL, the owner, 7 Dec 2026 |
| 25 | Quiz button words as Brilliant's Continue (the owner, 3.172.0) | Continue, Check, See results (Finish since 3.264.0, the owner's request, 15 Dec 2026), Back, Submit: 16 px (`--fs-in`), row 1's weight and spacing, no shadow under the words (3.313.0, at the owner's request, 24 Dec 2026; was `--word-shadow`, which now stays only on a chosen or right option). One exception, the owner's too: the white word on the green Continue has a faint shade round it, `--word-halo` `0 0 4px rgba(0,0,0,.25)`, because white on our bright green is only 1.6 : 1 (1.8 by day). It is Brilliant's own, fitted to the owner's zoomed screenshot: even on every side, nothing falls down (ours before fell 1 px down). Grey (16.7 : 1), charcoal (12.1) and orange (9.1) need none and have none | 3.172.0, 3.313.0 | FINAL (9 Dec 2026; the shadow taken off, and the faint one on the green, at the owner's request, 24 Dec 2026) Tried on the owner's phone and locked as in 3.313.0 (the owner, 25 Dec 2026). |
| 26 | Every button as the quiz's Continue, a face of one flat colour on a soft edge (the owner) | Every `.btn`, the sign-in button and Sign out 16 px; no button's word has a shadow (3.313.0; the green Continue's faint one apart, row 25); the face is one flat colour, no light from above (3.313.0, the owner's pick no. 4, as Brilliant's; `--btn-light`, 3.173.0, is gone, on a pack's price tag too); the 4 px edge is one soft step darker than its face, 1.6 to 1.7 : 1 (Brilliant's: 1.3 to 1.7): grey `#E5E5E5` on `#B3B3B3` with black words at night, charcoal `#363636` on `#000000` with white words by day, orange `#FF8D23` on `#CC6A0C` with black words in both, green row 8. Pressed, the edge keeps that colour. Skip plain (3.174.0) | 3.173.0, 3.313.0 | FINAL (9 Dec 2026; flat and the soft edge at the owner's request, 24 Dec 2026) Tried on the owner's phone and locked as in 3.313.0 (the owner, 25 Dec 2026). |
| 27 | The Topics panels as Brilliant's, in every course (the owner) 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): at night too line and lip are `--edge` (#363636, it was #333333). | Night: inside `--pn:#141414`, the page's own colour (row 34; `#1C1C1C` until 3.323.0), line and lip `--pn-line:#333333` (as locked; 3.297.0 to 3.300.0 had `#262626` and `#3E3E3E`, taken back in 3.300.1 at the owner's request), no shadow (`--pn-shade:none`). Day: inside white (`--surface`), line and lip `--pn-line:var(--edge)` (#E5E5E5), no shadow. Line 2 px, lip 6 px. | 3.187.0–3.191.0, night greys back 3.300.1 | **FINAL** (the owner, 11 Dec 2026; the night ground changed at the owner's request, 31 Dec 2026) |
| 28 | Training's pieces by touch as by drag (the owner) | A piece is dragged into the box, and a placed piece is dragged back out the same way (`dragOut`: the figure takes the pointer, `touch-action:none`, so the page does not scroll it away); a tap turns a placed arrow or takes a mark back. Same in every course | 3.228.0 | FINAL, the owner, 13 Dec 2026 |
| 29 | Training's motion, calm and in hand (3.228.0 to 3.237.0, the owner) | A piece in the hand follows the thumb once a frame on its own layer; it rises `LIFT_PX` 16 px above the thumb along an exponential ease-out over `LIFT_MS` 560 ms (about 5 px in the first 40 ms); no vibration on a touch. A piece in the figure is taken in hand once the thumb moves 6 px or stays down 160 ms (3.242.0, at the owner's request, 14 Dec 2026: a tap only turns it, with no lift), where and as big as it stood there (lines 2.6 px). Carried out, it keeps its figure size until put down, then settles to its own size in 120 ms. A turn takes 200 ms (`--t-fade`, `--ease-std`); a mark fills or empties over `--t-dot`. A missed part or option, and the answer shown, glide to their place (300 ms) and land in one move. The answer is shown step by step (3.238.0, at the owner's request): each wrong part first changes where it lies, one at a time with a 650 ms pause (a mark fills or empties, an arrow turns 45° at a time); then the parts go to their places one at a time; then the figure turns green. 3.241.0 (at the owner's request): in the answer shown a turn takes `--t-dot`, 520 ms apart; each glide 640 ms on cubic-bezier(.45,0,.2,1), 360 ms apart; a piece grows to the size it lands at on the way. 3.242.0 (at the owner's request): solved by hand, a set's result panel comes, its word Nice! (at the first go) or Well done! (after Try again, or a training played again), no XP; in the ?'s place a green round button with a circular arrow (`.tr-replay`, the ?'s motion) takes the figure back to the start and shows the answer again, step by step. Dots show this play only; a tried piece keeps its look. Check, everywhere in the app, comes ready after `--q-ready` 100 ms (`.btn-check.rise`). 3.246.0 (at the owner's request, measured frame by frame on Brilliant's Submit): a Check not ready lies flat 4 px down, where its lip will be; ready, its colour turns at once (`q-on`, `--t-snap` 1 ms) then (3.280.0, the owner's pick R3 of three prototypes, 18 Dec 2026) lies flat `--q-flat` 220 ms and rises 4 px in `--t-rise` 260 ms on `--ease-swift` (3.284.0, the owner, 18 Dec 2026: "Check is still slow"; Brilliant's Submit measured again at 30 fps: white one frame after the digit, risen in about 100 ms, no flat: now `--q-ready` 30 ms, `--q-flat` 0, `--t-rise` 100 ms), its lip showing as it rises (`q-up`); the result panel's Continue comes the same way after `--q-go`; in Training a Check that steps back sinks the same 4 px in 120 ms, then turns grey (`.fall`) | 3.237.0, rise 3.280.0 | FINAL, the owner, 14 Dec 2026; the rise changed at the owner's request, 18 Dec 2026 |
| 30 | Every Training teaches its answer step by step, and can show it again (the owner: "every animation must be understood step by step, however smart the user is") | In every Training, of every chapter and course now and later: the answer shown (after two misses, Skip, or the replay) goes one step at a time, smooth and even, never at once and never in a sudden rush (a mark fills or empties, an arrow turns 45° at a time over `--t-dot`, 520 ms apart; each piece turns and glides 640 ms on cubic-bezier(.45,0,.2,1) (`--t-show`, `--ease-show`), 360 ms apart, and grows to its size on the way); the figure turns green only after the last step. A tap on a placed piece only turns it, with no lift. A miss brings the set's own Try again panel (Not quite, and Try again under it, 108 px; `trTry`), not a band of its own. A level ends with a set's result panel: Nice! (solved at the first go), Well done! (after Try again, or a training played again), Not quite (shown by itself) or Skipped; no XP in Training. In the ?'s place a green round button with a circular arrow (`.tr-replay`, `trRpIcon`: an arc with a square-cut start and a solid sharp triangle head, green on the right panel; every 1.6 s it grows, rolls once round and settles; the button and its motion locked by the owner, 14 Dec 2026, 3.244.0; 3.314.0, at the owner's request, 24 Dec 2026: the arrow's line is 2.5 px, as the X's and the Back's, for it was thin beside the ?; its size, shape and motion as they were; 3.337.0, at the owner's request, 2 Jan 2027: its round is the glass of row 69) takes the figure back to the start and shows the answer again step by step, as often as wished. A new kind of Training gets all of this before it ships 3.254.0 (the owner, 14 Dec 2026): tapped, the replay button plays its roll once (`rp-go`, `--t-rp-tap` 800 ms), then the result panel goes down out of the way (`.tr-away`) while the answer is shown again, and comes back (`.tr-back`) once it is in; with motion off, at once. 3.256.0 (the owner, 14 Dec 2026): the panel slides down just past the screen's foot, quietly (`--t-away` 360 ms, `--ease-std`); the solved figure fades out while the figure as it was at the start fades in where it stood (one crossfade, `trXfade`, `--t-xfade` 640 ms), then the answer plays. 3.257.0 (the owner, 14 Dec 2026): tapped, the replay button plays the very motion it repeats by itself (`tr-rp` over `--t-rp`), once; no ring round it and no change in its look while the answer plays (no `disabled`). 3.259.0, FINAL (the owner, 14 Dec 2026): tapped, the replay button only grows and its arrow rolls once round, nothing more: no ring, no dark edge, no coloured arc (its tap class is `rp-go`, never `spin`, which is the busy spinner's, kept to `.busy .spin`). 3.284.5 (the owner, 19 Dec 2026: "tap karte hi bada ho aur ghoome, aur turant baad solution"): tapped, the button grows and its arrow rolls once round at once, together, over `--t-rp-tap` (800 ms; its own keyframes `tr-rp-go`, `tr-rp-go-q`, for a browser does not start again a running animation of the same name, and the tap only snapped it to rest); as the roll ends the panel goes down and the crossfade begins, and the answer's first step comes as the crossfade ends, with no wait between; with motion off (the roll does not play), all of it at once (`trRpWait`). 3.287.0 (the owner, 20 Dec 2026, at the owner's request): at the tap, all together over `TR_RP_MS` 500 ms (`--t-rp-tap`, `--t-xfade`), the button grows and its arrow rolls round (from where its hint left it, `rpFrom`), the placed answer fades out as the start fades in, and the panel goes down; `TR_RP_GAP` 75 ms later the answer starts. Each piece of the answer is shown as a thumb would place it: chosen where it lies (it pops to `PICK_POP` 1.12 over `PICK_POP_MS` 120 ms, dark with its shadow), carried 640 ms on `--ease-show`, and set (its shadow goes and it comes back to its size over `PICK_SET_MS` 90 ms), then green. A piece touched by the thumb pops the same way, is carried popped, and settles to its size where it is put down; one taken out of the figure keeps its figure size and does not shrink at the touch. 3.313.0 (the owner, 24 Dec 2026: "its patch grew once, its arrow went once round, and then the solution came; now the solution comes at once. Bring it back, smoother, with 0 % lag"): the round is seen whole again, before anything else, as in 3.284.5. The patch grows to 1.15 under the finger, at the touch (110 ms); at the tap the arrow goes once round from where it stands, at the hexagons' pace, over `TR_RP_MS` 500 ms (640 at the most), and the patch settles as the round ends; the figure and the panel stand still. Then the panel goes down and one crossfade (`TR_FADE_MS`, `--t-xfade` 500 ms) takes the figure to its start, and `TR_RP_GAP` 75 ms later the answer plays. Only `transform` and `opacity` move, and what takes work is done while the arrow rolls. (In 3.287.0 the panel went down in the very moment the round began, so it played where no one could see it; CI read only the code and said nothing.) With the phone's reduce-motion there is no round and the answer comes at once; Reduce animations leaves it on (3.223.0). What is seen is measured in the browser, in every Training ("the replay is seen" in check.js). | 3.243.0 – 3.244.0 | FINAL, the owner, 14 Dec 2026 Tried on the owner's phone and locked as in 3.313.0 (the owner, 25 Dec 2026). |
| 31 | A button presses as a real one, everywhere (the owner, on Brilliant's buttons) | Under a finger every button (`.btn`: Check, Skip, Continue, Practice, Start, Training's, a sheet's, a dialog's) goes down quick from the start (`--t-press-dn` 90 ms) its whole edge (`translateY(4px)`, `box-shadow:0 0 0`; Skip its 2 px), even on the lightest tap (`.prs` keeps it down, the same look as its `:active`); a light tap is a real press (3.250.0). Once fully down it stays 70 ms more (`PRESS_WAIT`, the owner's pick of 40/50/70/100 ms prototypes), then (3.282.0: at once, `PRESS_WAIT` 0) its work starts as it rises (`pressClick`, one capture listener, so a button with its own onclick does the same). A mouse, a key, motion off and the sign-in buttons: a tap works at once. 3.280.0 (the owner's pick S3 of three prototypes, 18 Dec 2026, on Brilliant's Submit): Check (`.btn-check`, every Check: a set's, a paper's Next, Training's) goes down the same way and stays down; once down it turns to its edge alone (`.sink`: `--off`, an inset 2 px line of `--neutral`) and the button beside it steps back (35 %, not tappable); `CHECK_SINK` later (300 ms in 3.280.0, 100 ms in 3.282.0) its work starts, and no other tap is taken meanwhile (`checkSink`). 3.282.0 (the owner's pick A of three speed prototypes, 18 Dec 2026, measured on Brilliant's video: "everything became slow"): no rest after a button is down (`PRESS_WAIT` 0); Check's wait is 100 ms (`CHECK_SINK`) with a small ring turning in it instead of its word, then its answer; Continue (the 3.281.0 sink is withdrawn) goes on at once; a keypad key touched on the Try again sheet is not lost: it sounds at the touch, starts the new try and types (`ACTIONS.retry`, `S.keyQ`, the sheet leaves in 100 ms)  3.283.0 (the owner, 18 Dec 2026, Brilliant's Submit studied at 30 fps): Check alone does not move under the finger, it stays up as long as the finger is on it; the frame the finger lifts, its face turns grey (`--off`) with the ring in place of its word while its lip is still light; the face slides down onto the lip in `--t-press-dn` (90 ms, `ck-sink`) and the lip greys with it; then it lies flat, no line 3.321.0 (the owner, 30 Dec 2026): the main button of a sheet and of an end page presses as Check does, still under the finger, then its face, then its edge, then the page (`asCheck`; §12.2) | 3.248.0 – 3.253.0, Check 3.280.0, speed 3.282.0, Check's lift 3.283.0 | **FINAL** (the owner, 14 Dec 2026; Check's sink at the owner's request, 18 Dec 2026; speed at the owner's request, 18 Dec 2026; Check's lift at the owner's request, 18 Dec 2026) |
| 32 | The sounds of a right answer's XP and of the keypad, and Continue that moves one step (the owner, tested on his phone) | The XP coin (`sfx('coin')`, 3.264.19): B5 then E6 clean bells, a soft octave over each and a warm body (E5, E4) under the second; no noise and no metal ring. A keypad key (`sfx('key')`, `playKey`), since 3.323.0 a tick and, 7 ms after it, a tock, so near that an ear takes them for one press (the owner, 29 Dec 2026, on 3.317.0's drawn one: "sweet, but not a keypad: a drum, or artificial"; 30 Dec 2026, on real keys: "very sharp", "no knock-knock on the ears"; 31 Dec 2026, on a recording of a key he finds sweet: "ours in that manner, a little heavier, bolder; its loudness is right, no more"). Both are pieces of our own open recording of a mechanical keyboard (the Durock Alpaca switch of kbsim by Thomas Lai, MIT, `LICENSE-kbsim.txt`), filtered to that balance; nothing of the other app's sound is in it. The tick is at its top within 2.5 ms and at half of the tock; the tock is lower than in that recording, with more than half of its energy from 400 to 1,200 Hz (the weight that was asked for); under 6 % of its top is left after 18 ms, and nothing of the key's way up. Its peak .12 of full scale: as loud to the ear as the key in the recording, about half of 3.317.0. Five sounds, never the same twice running, straight to the phone. One key speaks at a time: a new one hushes the last within 1 ms, and of two thumbs in the same moment the second is heard 20 ms after the first. `check.js` plays them with the app's own code and listens: the locked recording, the tick and the tock, the body, the loudness, the end, and two thumbs at every distance. Continue (and every tap) after one question to the next waits `Q_LOCK_MS` 100 ms, so a double-tap never moves two steps (3.264.18) | 3.264.12–3.264.19, key 3.278.0, soft 3.317.0, a real key 3.323.0 | **FINAL** (the owner, 16 Dec 2026; the key changed at the owner's request, 17 Dec 2026; made soft at the owner's request, and locked again, 25 Dec 2026; a real key, short, a little heavy and quiet, at the owner's request, 29 to 31 Dec 2026; the owner heard it in three weights, took this one and wrote FINAL, 31 Dec 2026) |
| 33 | A Venn of three in red, green and blue (the owner picked the black card of three prototypes; premium and refined at the owner's request) | `[[venn3:…]]` and the Venn training are drawn by one builder, `vnBody`. 3.273.0 (the owner, 17 Dec 2026: "a charcoal / space-grey card so the white middle reads; no lines; each circle its own soft shadow; natural, not over-glowing; premium colours"): a space-grey card (`--gv-c1` to `--gv-c2`, corners 10) with a soft grey shadow and no visible edge; the seven parts matte in `--gv-l0`–`l6` (red `#EE3B45`, green `#4CB85A`, blue `#3F63D8`; yellow, cyan, magenta where two meet, white where all three), flat (3.274.0: zero glow, `--gv-h*` the same as `--gv-l*`); the lit parts cast one thin neutral shadow together, never of their own colour (from the shape of all of them, offset 1, blur 0.4, 30 %), drawn under every part, so it falls on the card only and never on a neighbouring part (3.281.0, the owner, 18 Dec 2026: "the shadows meddle with each other"); a lit part has nothing dark under it (its dim shape and tints leave once its light is up), so where two lit parts meet the edge is clean; no lines on the circles; dim parts are 24 % of their colour on the card (`--gv-d*`). A question's card is 300 wide, as wide as the keypad over one, on a short screen too (3.279.0: the empty room gives way first, the gap under the dots 40 → 16 px, then the figure's and the answer's 24 → 12 px; then the question's words, to 80 %; only then the card), its names in the corners and its numbers drawn at the keypad keys' own 16 px and 600 on the screen (`vnFigFs`, 3.279.0; on a card made smaller, smaller with it) in a dark shade of each part (`--fv3-n*`). The Training: the same card (240 × 168) where the keypad stands, each name drawn at the keypad's own 16 px and 600 (`vnKeyFs`, whatever the card's scale) inside its own circle's own part, light (`--gv-tl`) while that part is dim, black (`--gv-tx`) once it is lit; tap a part to light it; when won the card's edge turns green. 3.291.0 (the owner, 20 Dec 2026, at the owner's request; 3.290.0's recessed look replaced): the Training's Venn is drawn as a counting figure (`vnTrain`): no card; the three circles in thin grey lines (1.6 px, `--ink3`) that cross where they meet; as wide as the page (24 px each side), up to 420 px, no taller than 45 % of the screen; a tap on a part chooses it (no + key: the tap is the choice); the parts chosen are drawn over the lines as ONE shape, each part exactly its own region, in its light (`--gv-l*`), so no circle's line shows inside them; round their outside one line of the figure's ink (1.6 px, `--ink`, not bold) and one shadow outside it (`--tr-drop`, as a counting figure's chosen part), none inside; 3.291.1 (the owner, 21 Dec 2026: the edge and the grey lines did not meet at the tips): that line is drawn on the circles' own path, the very path of the grey lines (each circle's line in four pieces, one in each room of the other two: grey where neither side is chosen, the ink where one side is, none where both are), and where it turns at a crossing a round dot of the ink, as wide as the line, closes the corner; the names in their circles at the keypad's 16 px, 600, in `--ink`, black once their part is lit; when won the circles' lines turn green (`--right-opt`). A question's card is as it was. | **FINAL** (the owner, 17 Dec 2026; refined at the owner's request, 3.273.0; one shadow at the owner's request, 18 Dec 2026, 3.281.0) |
| 34 | A panel's inside is the page's own colour, by day and at night, in every course; its border alone shows it (the owner, 22 Dec 2026: "why did the inside of every panel turn grey, brighter than the background? put it back and make it FINAL") 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): the panel's line is 2 px (it was 2.34); the inside stays the page's own colour. | Every panel, card, option and sheet: `--surface` = `--bg` (night `#141414` since 3.324.0, `#1C1C1C` before, day `#FFFFFF`); the Topics panels at night `--pn` = `--bg`; a not-ready or chosen control `--off` `#222222` at night, faint. Not a panel, so apart: the keypad's pad and keys, a result's sheet, a row under the finger | 3.30.0, back 3.300.1 | **FINAL** (the owner, 22 Dec 2026; the night ground changed at the owner's request, 31 Dec 2026) |
| 35 | The zoom slider goes back to the point the student chose (the owner, 23 Dec 2026: "when I zoom out and zoom in again, it zooms to that same point") | Wherever a picture is moved and zoomed (the profile picture, the cover, and any editor made later, a prototype too): moving it with a finger, a pinch or the wheel chooses the middle. The slider never chooses: zoomed out, the window stays inside the picture; zoomed in again, it stands on exactly the chosen middle. Opened again (Edit picture, the cover's Move and zoom), it stands where it was left. In the code `CROP.ix, iy` is the choice, `cx, cy` only where the window is | 3.295.1, 3.295.5 | **FINAL** (the owner, 23 Dec 2026) |
| 36 | The icon's lamp: 55 % of its tile (the owner, 23 Dec 2026, on the phone's own home screen: "far too small" at 40 %, a little too large at 60 %, then 55 % out of 55 / 50 / 45 %) | The lamp's width is 55 % of the tile's design box in every icon file, its middle where it was: 50.5 % of the file's width in `icon-*`, 48.7 % in `maskable-*` and `monochrome-*` (the phone shows those larger). So it covers as much of the tile as Uber's name does of its own (17 %, measured on the owner's phone). The opening in the installed app begins with that same lamp (§12.27): `LAMP.part` 0.55 | 3.305.1 | **FINAL** (the owner, 23 Dec 2026) |
| 37 | The You tab: the cover never shows under the sheet (the owner, 23 Dec 2026: "however far it is pulled, the page behind must not be seen below") | The sheet's solid shape (`.pf-shape`) goes on a whole page below its rows (`bottom:-100%`), so pulled up slowly or flung, to its end and past it, only the page's own colour is under the rows | 3.305.0 | **FINAL** (the owner, 24 Dec 2026) |
| 38 | The You tab: the profile above, the panels low (the owner: "too crowded; the profile's things above, the rest down in the thumb's reach") | Picture, name, IOPET ID, bio and Edit profile stand above; Achievements, then the panel of Course and My goal 24 px under it, stand over the bar (`.pf-in` a column as tall as the sheet's room, `.ach-strip` `margin-top:auto`). The free room lies between the two, 24 px at the least; with none left the sheet scrolls | 3.305.0 | **FINAL** (the owner, 24 Dec 2026) |
| 39 | On every sheet the heading is the loudest (the owner: "nothing on this panel has the heading's contrast") | On every sheet that rises from the bottom, in both themes: the heading in `--ink`; its options (`.sh-b`) and its plain button (`.m-actions .btn-sec`: Cancel, Close) in `--ink2`, at row 3's 88 %. The one filled main button (Save, Send, OK) and an option just tapped keep their fill | 3.305.0 | **FINAL** (the owner, 24 Dec 2026) |
| 40 | Settings and Edit profile open out of their hexagon and close into it (the owner: "ultra smooth, and no more time than it needs") | On the You tab, every course: under the finger the hexagon grows to 1.15; the page opens out of its patch in 300 ms and Back shuts it into it in 260. Edit profile: its words slide left into the rolling hexagon, fade in their last 4 px and are gone just before it, 450 ms in all. Only `transform` and `opacity` move; the bottom bar goes and comes with the You tab. The hexagon's patch is glass (3.312.0, at the owner's request), and the solid window fades in over it in the first 40 ms, on the way back out in the last 40. With motion reduced the page just changes (§7). 3.313.0 (the owner, 24 Dec 2026: "0 % lag, as soon as it is tapped"): the same motion, but it sets out within the tap itself, its pieces made ready under the finger; the page is built just after the first picture | 3.306.2, 3.312.0 | **FINAL** (the owner, 24 Dec 2026) Tried on the owner's phone and locked as in 3.313.0 (the owner, 25 Dec 2026). |
| 41 | The open cover's Back: the same arrow as every other Back (the owner: "beside the settings icon it looks small", then "consistency in the whole app") | On the You tab, every course: the arrow of `.pf-bk` is drawn 30 px, as every Back is (16.75 px wide; the hexagon of `.pf-me` across from it 17.19), in the exact middle of its 44 px round; no line round it, in both themes; its patch glass, and tapped the arrow flies off (3.312.0, at the owner's request) (§12) | 3.307.2, 3.307.3, 3.312.0 | **FINAL** (the owner, 24 Dec 2026) |
| 42 | The DP editor: the DP stands still on every step (the owner) | In `dp-edit` the DP has one place and one size on all five steps: Continue, Back, a swipe, a tap on a part of it and the keyboard do not move it; only the settings under it change (`size()` sets the place, no step does) | 3.303.0 | **FINAL** (the owner, 24 Dec 2026) |
| 43 | The DP editor: a swipe turns the step and never saves (the owner) | A finger moved left goes to the next step, right to the last one, the settings following the finger. At the ends, and past the name step with no name written, it only gives a little: a swipe never saves and never leaves; only the button does (Use it). A slider, the font wheel, the photo on Move and zoom and the name keep their own sideways move | 3.304.0 | **FINAL** (the owner, 24 Dec 2026) |
| 44 | The DP editor: the name is moved by touch on every step (the owner) | On all five steps the name follows the finger from the moment it moves, and stays inside the DP's foot, off the face; let go, Size, Bold and Curved or Straight come | 3.304.0 | **FINAL** (the owner, 24 Dec 2026) |
| 45 | The DP editor: a tap on a part of the DP brings that part's settings at once (the owner) | From any step, in one move, none of the steps between seen: the name its Text, the dark foot its DP shadow, the photo its Move and zoom. On Text a tap on the name brings Size, Bold and Curved. A tap moves nothing, not by a pixel; Back returns to the step the student was on | 3.307.0 | **FINAL** (the owner, 24 Dec 2026) |
| 46 | A page of panels has two contrasts, no third (the owner, 24 Dec 2026: "Course and its icon one contrast; NMMS Bihar, the ›, the border, all of these one contrast; only two levels") | In a panel's rows: the name and its icon in `--ink` (the Course mark's back card, which the owner wants grey, in the quiet grey: 3.311.0); the value and the › in one quiet grey, `--fld-note` (#4A4A4A dark, #D0D0D0 light); 3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): the panel's border and the rules inside it are `--edge`, as every border (they were the quiet grey). On You, Settings and every page behind them, Progress and a paper's first page, every course | 3.310.0 | **FINAL** (the owner, 24 Dec 2026) |
| 47 | Achievements opens (the owner, after it could not be shown until 3.309.0) | In every course, with motion on and off: a tap on Achievements on the You tab opens its page with a card for every achievement, each with its drawing. The medal's gold (`IC_GOLD`) keeps all four of its tones (`f`, `s`, `l`, `d`): without the last two the page cannot be drawn. Only that it opens is locked, not how the page looks | 3.309.0 | **FINAL** (the owner, 24 Dec 2026) |
| 48 | The marks on the cover are glass (the owner: "translucent, as the ? and the replay button") | On the You tab, every course: the patches of Back, Edit profile and Settings are see-through, the photo behind them blurred 14 px (`saturate(180%)`), no line, no shadow; `--cv-gl` is `rgba(40,40,40,.68)` in the dark theme and `rgba(255,255,255,.52)` in the light, pressed `--cv-gl-on`: the words read at 4.5 : 1 on any photo (§12) | 3.312.0 | **FINAL** (the owner, 24 Dec 2026) |
| 49 | The open cover's Back: one tap, and its arrow flies off (the owner: "it flies on like an arrow", felt and never waited for) | One tap is enough, though the finger slid a little or a pull has just ended. Under the finger the patch grows to 1.15; tapped, the arrow slides 40 px on, out of its patch, and the patch fades behind it, 220 ms in all, while the sheet already comes. With motion reduced nothing grows or flies (§7, §12) | 3.312.0 | **FINAL** (the owner, 24 Dec 2026) |
| 50 | A page of panels: one line, and short values (the owner: "the border is thick and the lines inside thin, it breaks the consistency") | The border of a panel and the rules inside it are one line, 2 px in `--edge` (3.322.0 (the owner, 30 Dec 2026, on Brilliant's: every border as thick and as dark as the next): it was 1.6 px in the quiet grey, §2 "One border"). A row's value is in the fewest words, on one line (`courseBrief`: NMMS Bihar; Class 11, BSEB). On You, Settings and every page behind them, Progress and a paper's first page, every course. Its colour is `--edge` | 3.309.0 | **FINAL** (the owner, 24 Dec 2026) |
| 51 | The marks of the Course and of Edit, and the thin Achievements tile (the owner's own drawings) | Straight edges only (§12.13, "Sharp edges"): the Course, which is also Topics, two fanned cards with a cut corner, the back one grey, the front one in ink; Edit a sharp pencil with one cut line and a cut square end. The Achievements tile: 8 px over and under its 40 px star, about 59 px tall, only its name, in the middle of its height, no count | 3.310.0, 3.311.0 | **FINAL** (the owner, 24 Dec 2026) |
| 52 | The panels of a short page never touch (the owner) | On You, Settings and the pages behind them every panel, card and notice stands 24 px from the next; since 3.321.0 (the owner: "equal everywhere") on My Goals and Redeem a code too, a button between them as well | 3.312.1 | **FINAL** (the owner, 24 Dec 2026) |
| 53 | The head of a result sheet: the flag, "+10 XP", the ? and the replay's arrow (the owner: "100 % visual perfection, 0 % irregularity"; "consistency for the user's eye") | On every result sheet, in every course: the word, the ?, the + and the XP stand on one line, by the middle of their capitals, on every phone (§5b); the + close to its number, as one word; with motion reduced the whole number at once, never "+0 XP". The flag: an outline of 2 px with sharp corners, 12 × 16 px in its 22 px box (`SHARP.flag`), as quiet as the X (`--flag`: white 34 % in the dark theme, #141414 40 % in the light; on Not quite the sheet's own `--try-x`), its right edge on Continue's. The Training's replay: its arrow's line 2.5 px, as the ?, the X and the Back look, with no seam at its head; its size and motion are row 30. The ?'s round and place are rows 13 and 20 | 3.314.0 | **FINAL** (the owner, 25 Dec 2026) |
| 54 | The four tabs: no wait, and one tap is enough (the owner: "take the delay off all four tabs") | A tap on a tab is answered in the tap itself, by the bottom bar and by the page: the two long ones, Topics and Progress, stand ready beforehand, unseen and at rest (`rdyRun()`), and are shown only if they are word for word the page of that moment, never an old one. One tap is enough, and is one tap only: also while the page still glides, right after a pull on the You tab, and though the finger slid a little. Every course, motion on and off (§7 "No wait at a tab", §12.18). How the change of a page looks (the fade) is not part of this row | 3.315.0 | **FINAL** (the owner, 25 Dec 2026) |
| 55 | The DP is Settings' hexagon (the owner: "the DP must be hexagonal too, so that it stays consistent") | A student's picture, and the letter where there is none, is the true hexagon of Settings' mark, flat side up, with sharp corners (`--hex`): on You (180 × 156 px, 4 px of the page round it), on Edit profile, in the DP editor and its small samples, while it flies between pages, and as the thin line on the cover's page. The lines round a chosen font and colour, and a keyboard's focus, are hexagons too. Only the hexagon is tapped, not its box's corners. The name stays inside its foot, off the face. Every course, both themes. The round patches (rows 41, 48) are not part of it, and a line's thickness follows §2 "One border" (§12.2, the You tab) | 3.319.0 | **FINAL** (the owner, 31 Dec 2026) |
| 56 | Every sheet's buttons as the Quit sheet's (the owner: "End the session? is perfect; all the panels follow it") | The main button in Continue's grey, exactly where Continue stands (16 px from the sides, 20 px from the foot, 48 px), the other choice above it as a line, 12 px between; never side by side, never orange. What resets, deletes, withdraws, removes or leaves is the line above (its word red where something is lost), and Cancel or Stay is the grey one. The main button goes down as Check does: the face, then the edge, then the sheet goes; with motion reduced at once. A sheet with fields has its one button at the foot (3.295.10). Every course, both themes. The words' grey and a line's thickness and colour are not part of it (§12.2 "Every sheet as the Quit sheet") | 3.321.0 | **FINAL** (the owner, 31 Dec 2026) |
| 57 | The night ground is as dark as Brilliant's, one colour in the whole app and every course (the owner, 31 Dec 2026, on Brilliant beside ours) | At night `--bg`, `--bg-deep`, `--surface`, `--nav`, `--pn`, `--bar` and the phone's top bar (`BAR.dark`) are `#141414`, red, green and blue alike, so no tint; the veil behind an open explanation is that colour at 50 %. The splash is apart: black | 3.324.0 | **FINAL** (the owner, 31 Dec 2026) |
| 58 | A message is the cover's glass (the owner: "exactly as the patches of Settings, Edit profile and Back: blurred, see-through") | Every short message that comes and goes by itself (toast) is a pill of the same glass as the cover's patches (row 48): `--cv-gl`, blur 14 px, saturate 180 %, no line, no shadow, the page's own ink, 36 px tall when its words take one line (padding 8 and 16 px). A message stands on a plain page in a clearer, lighter glass (`--ms-gl`: 16 % white in the dark, 8 % ink in the light, blur 10 px), for no photo shows through it there; over pictures (Home, Topics, a chapter, the open cover, the picture pages, the DP of Edit profile scrolled under it) and over a sheet it is the cover's glass. On a page with a heading beside Back it stands 52 px down (40 until 3.334.0, when the heading came 10 px lower), in the free room under the heading (3.332.0, the owner). It fades in and out itself, stays 2.4 s, and one that follows fades over the one shown. At the top it stands 56 px down, between the header and the question; elsewhere above the foot; it never lies on a button. A browser that cannot blur shows the page's colour. Every course, both themes. The words of a message are not part of it; a new one is a few words | 3.321.0, 3.332.0 | **FINAL** (the owner, 31 Dec 2026; the clearer glass asked by the owner, 2 Jan 2027) |
| 59 | A text under a finger fades (the owner: "on every such text, Cancel, Quit, Edit profile, and smooth") | Every bare text that is tapped (`TEXTS`) goes into the ground with the touch and comes straight back as the finger lifts, at the speed of a keypad's key: `T_KEY` 40 ms out, 40 ms back, evenly, gone until 50 ms from the touch at least (`PAD_MIN`). Of a sheet's line button (`WORDS`: Quit, Reset, an option) the words alone, its line stays. What the tap does never waits for it; a finger that drags lets it come back; nothing moves. With motion off it only dims. Every course, both themes. Buttons that press (row 31) and the glass marks on the cover (rows 40, 48) are not part of it (§7, §12.6) | 3.327.0 | **FINAL** (the owner, 31 Dec 2026) |
| 60 | One border in the whole app (the owner: "as thick, as dark, with the same contrast, everywhere, inside the questions too"; his pick A of two) | Every border at rest is 2 px (`--bw-edge`) in `--edge`: `#363636` at night, `#E5E5E5` by day: panels and the rules inside them, options, typed answers, keys, fields, second buttons, pills, tiles, chips, sheets. A state changes its colour, never its width. Every course. What is not a border (the path's 3 px line, a lip, a glass rim, a spinner, a drawing's lines) is not part of it (§2 "One border"; `check.js` 2h) | 3.322.0 | **FINAL** (the owner, 31 Dec 2026) |
| 61 | One heading (the owner: "all headings in the text of End the session?, everywhere"; his pick on a demo) | The name of every page and every sheet is Roboto Slab 500, 20 px (`--font-head`, `--fs-xl`, line 1.25, no letter spacing), from one rule; beside a Back its capitals' middle stands on the arrow's line. Every course, both themes. Hindi, the chapters' names on their pictures and a paper's or a document's headings (row 24) are not part of it (§3 "One heading"; `check.js` 2f) | 3.320.0 | **FINAL** (the owner, 31 Dec 2026) |
| 62 | A sheet closes smoothly, as one (the owner, on two recordings of a flash of grey and blur) | However a sheet is closed (the page behind, its button, Save, the phone's Back, pulled down, while it still rises), it goes down from where it stands in 240 ms (`MODAL_OUT`, `MODAL_EASE`), with its shadow, and the veil, its blur and the grey of the row that opened it go out with it; nothing ends in one picture. The keyboard goes with the sheet. With motion reduced it closes at once. Every course, both themes (§7 "Nothing changes in one picture") | 3.320.0 | **FINAL** (the owner, 31 Dec 2026) |
| 63 | A mirror's and a water image's letters show their answer one at a time (the owner: "as the rest of the app") | At Skip, a second miss and the replay, a letter in a wrong place first glides home as it stands there (`FIT_STEP` 300 ms); then one letter at a time turns over as it sets out and moves to its own place (row 30's pace: chosen, carried 640 ms, set), the next `FIT_GAP` 360 ms after it is in; one that only has to be turned does so where it stands. A right letter stays. Only after the last one is the image green. Every course, both themes (§12.26) | 3.328.0 | **FINAL** (the owner, 1 Jan 2027) |
| 64 | The four icons of the bottom bar (the owner's own drawings) | Solid, straight edges only (§12.13, "Sharp edges"), all on one line and in the tab's own colour: Home a true pentagon with a door cut out; Topics the two fanned cards (row 51); Progress three bars, the middle one taller and a little wider; You a head with a flat top and a body whose neck follows the chin, an even line from it everywhere (2 px; 1.7 in the bar's box of 24), cut below on both sides at 45° down to a foot of 6, its sides upright for 2, as drawn (3.335.0). In the bar each in a box of 24 px, as Brilliant's, on every phone (3.333.0; 35 until then), Home, Progress and You in the middle of their pills. The bar's colours, its pill, words and motion are not part of it | 3.311.0, 3.316.0, 3.325.0, 3.329.0, 3.333.0, 3.335.0 | **FINAL** (the owner, 31 Dec 2026; You cut below at the owner's request, 1 Jan 2027, in the shape he picked, 2 Jan 2027; as large as Brilliant's at the owner's request, 2 Jan 2027) |
| 65 | The cover stays as sharp as the photo itself (the owner: "exactly as perfect as the original photo's, whatever happens") | What is seen is cut once, out of the photo itself, at exactly the points of this phone's screen (`coverPx()`), JPEG quality 1: one point of the cut on one point of the screen, nothing drawn larger again, no blur at rest. The photo itself is kept on this phone, without the place and the time in its file, so that moved anew it is cut anew out of it. App shut, phone short of room, photo changed meanwhile: §12.2 "A photo stays as sharp as it was". Every course. The cover's dimness at rest is not part of it; nor is another phone, which has no cover | 3.326.0 | **FINAL** (the owner, 31 Dec 2026) |
| 66 | The DP stays as sharp as the photo itself (the owner, as row 65) | The same on You and Edit profile: its own true cut (`dpPx()`, the hexagon's box in the screen's points), out of the kept photo, no blur at rest. Every course. The backup's DP is a small one (512 px wide at most, 60,000 letters), and another phone shows that; it is not part of this row | 3.326.0 | **FINAL** (the owner, 31 Dec 2026) |
| 67 | The sound of Continue (the owner, on recordings of a Continue: "exactly this sound, nothing extra"; then once more: "copy exactly this sound, exactly, and a little louder") | The recording's whole tick, nothing added and nothing left out, drawn by the app (`GO_WAVES`; the recording itself is not in it): its two faint, higher touches, its 2 kHz knock and the quiet rest under it, over in 50 ms; 99.9 % the same wave. 1.6 times as strong: top .255 of full scale, straight to the phone. No bass, no note, no tail of our own. Heard once, as the finger comes down on Continue and every button that is as Continue; never felt. Every course. Which buttons are as Continue is not part of it (§7b) | 3.331.0, 3.338.0 | **FINAL** (the owner, 2 Jan 2027; exactly as the recording, without the little bass, a little louder, at the owner's request, 2 Jan 2027) |
| 68 | The Back's arrow, and its change into the X and back (the owner: "sharp edges, shorter fins, bolder", then "ultra smooth, not one pixel off") | Every Back's arrow is one drawing (`LI_PATHS.arrow`, §12.18): a sharp point, square ends, a 2-unit line, fins of 4.29 units, 30 px drawn, in `--ink` (3.334.0; `--ink-x` before). Going from an arrow's page to an X's, or back, the mark changes in its place in 300 ms (`NAV_MS`, `NAV_EASE`): its strokes only slide, by transform and opacity, never a turn, a crossfade or a swap, and the real mark takes over without a pixel changing; the glass seen under the finger (row 69) thins away meanwhile. With motion reduced there is no change to see: the new mark is simply there. Every course, both themes. The X itself is row 5, their place row 17, the open cover's Back rows 41 and 49 | 3.305.3, 3.307.1 | **FINAL** (the owner, 2 Jan 2027) |
| 69 | Every Back and every X stands alone, and its round of glass comes with the finger (the owner, on a screenshot of the patch at rest: "very ugly; the size is exactly right; let it come on the tap, with the animation; glass, or liquid glass, or the two mixed") | Every page's Back, the X of every set, paper and Training, the end page's: the 30 px mark in `--ink`, 44 px to tap, 12 px from the top and the left, nothing round it at rest. Under the finger a 44 px round of glass comes in behind it and both grow to 1.15 (110 ms, opacity and transform only). The glass (`--lg`): simple, clean and smooth (3.339.0, the owner: the sheen, lit corners and shadow of 3.337.0 "looked cheap"; "a little glass, a little liquid glass, premium"; "its border seen to a limit, its edge sharp, never blurred; the glass very smooth"): clear in its middle (white 6 % at night, ink 3 % by day) and denser towards its edge in one smooth curve (19 %, 12.5 % at the very edge), as a lens; there it is cut clean, so the round is seen about as quietly as a border (row 60); no line is drawn round it, no sheen, no shadow. What lies under it is blurred 6 px, and only where something does (the next page as the glass goes, the sign-in picture): over a plain page a blur changes nothing and leaves faint stripes. Tapped, the mark slides 40 px on, out of its glass, which thins away behind it, 220 ms, as the page already changes; if the next page has the same mark, that one comes up in its place; if it has the other one, the mark changes (row 68) as the glass thins away. A quick tap sees the glass whole for a moment too; the phone's own back brings none. With motion reduced nothing grows or flies, the glass is there while the finger is. **The ? (row 13) and the Training's replay (row 30) stand in the same glass at rest**, on the right and the wrong sheet. Over the sign-in picture it is the light theme's. Every course, both themes | 3.334.0, 3.337.0, 3.339.0 | **FINAL** (the owner, 2 Jan 2027; the glass, only on the tap, then simple, at the owner's request the same day) |
| 70 | The sound of a right answer (the owner, on a recording of one: "copy exactly this sound, nothing extra, 100 %; only a little louder, to suit our sounds"; then his pick, B of three loudnesses) | The recording's own, drawn by the app (`OK_WAVES`; the recording itself is not in it), 99.5 % the same wave: a soft knock, then four pairs of notes that rise (D#3 F4, A#3 C5, D#4 G4, A#4 D5), one about every 90 ms, each with its tiny tick, over in .45 s. 3.2 times as strong: top .78 of full scale, straight to the phone. Heard once, at Check, for every right answer the student gives. Every course. Not part of it: when the panel, the green and the XP's coin come, the light touch felt with it, and the sound of an answer the app shows by itself (§7c) | 3.338.0 | **FINAL** (the owner, 2 Jan 2027) |

- **3.152.0 (the owner, 7 Dec 2026), every course:** in a set the question starts at the top, 40 px under the dots, and grows down; the answers (options or a game) stand at the bottom, over Skip and Check, so answers of one kind are in the same place in every question. The dock keeps Skip and Check's height in every state and a result sheet of any height comes over it, so nothing moves when Check is pressed or Try again goes (a question too long for the screen still scrolls to show its answers). 3.154.0: the answers stand 24 px above the tallest sheet, so no sheet touches an option or a key. This replaces 3.39.0's block in the middle (§12.19).

## 0b. One rule, every course (3.140.0, the owner, 5 Dec 2026)
A feature works the same in every course (NMMS, NEET, any added later): same look, same motion, same conditions; only the content differs, and Hindi text may be set apart. Where two pages do one job they share one builder. CI (`check.js`, "every course alike") opens each course as a guest and measures it, motion on and off: a locked panel's lock runs its two orange stripes (never inside the grey emoji box), and the ? by a result swings until its reason is read; with "Reduce animations" or the phone's reduce-motion on, both stand still.

## 1. Principles

1. **One screen, one job.** Each screen has one main action. It is the only big coloured button,
   full width, at the bottom, in the thumb's reach.
2. **Colour = meaning, shade = state, motion = feedback.** A hue appears only where it means
   something. Brightness and weight show state (current, done, locked). Things move only when
   something changed because of the student.
3. **Fewer words.** No instructions for things every app does ("tap Check"). One bold line and at
   most one grey line per moment. Icons replace words where the icon is universal (flag = report,
   ↻ = again, ✕ = close).
4. **Numbers carry the moment.** XP, streak and score are shown big: the icon above, the number, and a short label
   under it (numbers come before words, §8).
5. **Honest and calm.** No fake urgency, no fake numbers, and a mistake is never punished in
   words. "Not quite", never "Wrong!".

## 1b. The rulebook in numbers (3.21.0)

Measured on the app's 93 screens in both looks, then set. "Share" is how far a grey stands from its
ground on the way to full ink (in L*, the eye's scale): 0 % is the ground, 100 % is `--ink`.

**Text: three levels, and a grey that is never text.**

| Level | Token | Dark (on a card) | Light (on white) | Share | Used for |
|---|---|---|---|---|---|
| Primary | `--ink` | 14.9 : 1 | 18.4 : 1 | 100 % | what the screen is about: titles, values, answers, button words |
| Secondary | `--ink2` | 8.0 : 1 | 8.4 : 1 | 72–74 % | what explains it: one line under a title, labels, quiet links |
| Tertiary | `--ink3` | 5.2 : 1 | 5.4 : 1 | 57–59 % | hints, placeholders, small print, locked things |
| A row's value | `--fld-note` | 1.9 : 1 | 1.5 : 1 | ~20 % | only the value at the right of a menu row and, since 3.321.0, the words under a sheet's heading (§12.2) (`.menu-meta`: NMMS Bihar, 24 days left): the same as its ›, its panel's border and the rules inside (3.310.0, §0 row 46), never over 2 : 1, the colour of the note under a box (3.309.0, the owner's pick B of two, 24 Dec 2026; far under the 4.5 : 1 of §3, so nothing a student must read may stand there alone) |
| Marks only | `--ink-deco` | 2.5 : 1 | 2.5 : 1 | ~35 % | a sheet's handle, a divider dot. Never words |

- Tertiary cannot go lower (a row's value is the owner's one exception): under 4.5 : 1 small words fail on a cheap screen in the sun. Hierarchy
  below that is made with size and weight, not with a fainter grey.
- The steps are the same in both looks (3.22.0): light's secondary was `#5E5E5E`, 6.5 : 1, one small
  step above tertiary (5.4), so the two levels read as one. It is `#4D4D4D` now: 18.4 / 8.4 / 5.4 beside
  dark's 14.9 / 8.0 / 5.2.
- One level per piece of text. Bold is for the primary level and for buttons; secondary and tertiary
  text is regular or semibold, never bold and grey at once (a bold grey line competes with the title).

**One border** (3.322.0, the owner, 30 Dec 2026, his pick A of two, on Brilliant's; FINAL, §0 row 60). Every border in the app is 2 px (`--bw-edge`) in `--edge`: #363636 on #141414, #E5E5E5 on white.
Panels and the rules inside them, options, typed answers, keys, fields, second buttons, pills, tiles, chips and sheets alike. A state changes the colour, never the width: chosen `--neutral`, right
`--right-opt`, in use `--outline-on`, done or chosen in a course `--primary`, wrong in a form `--field-bad`. `check.js` (2h) keeps it. What is not a border keeps its own measure: the path's 3 px line, a lip,
the glass's rim, a spinner, the lines of a drawing. The price, known: a field or a second button is fainter than before (1.4 : 1, it was 3 : 1). The table below is how it was until 3.320.0.

**Lines until 3.320.0: three kinds.**

| Kind | For | Token | Width | Dark | Light | Share |
|---|---|---|---|---|---|---|
| A0, a panel's own edge (3.30.0, Brilliant's) | every card, panel, notice, chip, stat block | `--edge` + `--edge-in` | 2.33 px (7 px at 3x) | `#363636` on `#141414` | `#E5E5E5` on white | the panel is the page's colour, day and night (§0 row 34) |
| A1, a page of panels (3.309.0, the owner) | You, Settings and every page behind them, Progress, a paper's first page: the panel's border and the rules inside it alike | `--pg-line` = `--fld-note` (3.310.0; was `--edge`) | 1.6 px both (`--bw-opt`; were 2.33 and 1) | `#4A4A4A` | `#D0D0D0` | the border and its rules are one line, in the colour of a row's value and › (§0 row 46). The Topics path and the quiz keep their FINAL lines |
| A, a line inside or between | the rules of a list or table, the path joining chapters or Marks | `--line` | 1 px (`--bw`), 2 px for a path | 1.2 : 1 | 1.3 : 1 | ~10 % |
| B, a control with its own fill | pills that act, steppers, round icon buttons (1 px); what can be chosen: options, course rows, subject tiles (1.5 px) | `--line-2` | 1 or 1.5 px | 1.5 : 1 | 1.7 : 1 | ~20 % |
| B, a control that is only a line | every text field, every second button, a button not ready, a checkbox | `--outline` | 1.5 px (`--bw-ctl`) | 3.1 : 1 | 3.5 : 1 | ~40 % |
| C, in use | the field with the cursor in it | `--outline-on` + a 1 px ring (`--ring`) | 2.5 px in all | 6.4 : 1 | 6.5 : 1 | ~65 % |
| C, said by the student | the chosen answer of a question | `--ink2` + a 1.5 px ring (`--bw-ctl`) on `--ctl-on` | 3 px | 8.0 : 1 | 8.4 : 1 | ~55 % |

- Why a control that is only a line is brighter than the directive's 20–30 %: it has no fill, so the
  line is all there is to see, and under 3 : 1 a field cannot be found (WCAG 1.4.11).
- Why focus is not ink: a white outline shouts. 6.4 : 1 with one more pixel is twice the line at rest
  and reads as "here" at once. Its colour also says the state: green when right, muted red when wrong.
- Why the chosen answer is grey, not ink (the owner chose C, 14 Nov 2026): it is what the student said, so it must be the
  strongest frame on the page (8 : 1, more than any field in use), but its words must read before its frame: an ink ring
  as strong as the text made the frame louder than the answer. The letter key stays ink-filled, so "chosen" is still
  told by more than a line.
- State colours replace the grey, never add to it: right `--good`, wrong `--field-bad` (a quieter red
  than `--wrong`), current or on `--primary`.
- No glow anywhere. No shadow on a page in either look (3.29.0: `--shadow-1` and `--shadow-2` are `none` on light
  too; a panel is its colour and its faint line, §12.13); no button has one (3.22.0: the second button, the round
  buttons and the course pill had).

**Sizes.**

| Token | Value | For |
|---|---|---|
| `--h-ctl` | 56 px | a field |
| `--h-btn` | 48 px | a button, every kind (3.40.1, Brilliant's; §5b) |
| `--h-row` | 48 px | a line of words to tap (guest, "Skip for now") |
| `--tap` | 44 px | the least a finger needs; a smaller drawing gets an unseen area up to it |
| `--ic` / `--ic-sm` / `--ic-xs` | 24 / 20 / 16 px | an icon; inside a control; inside a chip |
| `--fs-in` | 16 px | what is typed (smaller makes iPhones zoom in) |

**Space, by what it separates** (all on the 4 pt grid; §4).

| Token | Value | Between |
|---|---|---|
| `--sp-icon` | 8 px | a mark and its words |
| `--sp-in` | 16 px | words and the edge of their control or sheet |
| `--sp-rel` | 8 px | things of one group: field and field, button and button |
| `--sp-grp` | 16 px | one group and the next (the ways in, the consent, the foot) |
| `--sp-sec` | 24 px | one section and the next; a sheet's handle and what is under it |

- Things that belong together stand closer than things that do not. If two gaps look alike, the
  parts read as one group.
- The same steps on every page (3.23.0; they were 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 22, 26, 30 px here
  and there):

| Between | Space |
|---|---|
| a small mark and its words inside a chip or a pill | 4 |
| an icon and its words; a number and its label | 8 (4 under a big number) |
| a picture tile (44–54 px) and its title | 12 |
| rows of one list (settings, menu); options of a question; a label and what it names | 8 |
| cards that stand alone (topic rows, course rows, stat boxes, badges, a pack) | 12 |
| words and the edge of their row or card | 16 at the sides, 12 above and below (16 in a card that holds a block) |
| one group and the next | 16 |
| one section and the next; the big card's inside (hero) | 24 |
| a page's opening picture and what follows; the end of a page | 32 |
- Type does not grow or shrink with the screen: the eight sizes are the same on every phone, and
  the layout gives way instead (the brand above the sign-in sheet gets smaller, a short phone hides
  a page's mark, a title drops one step at 370 px and under). The phone's own font-size setting is
  not followed yet (see §11, open points).

## 1c. The states of a part (3.21.0)

Every part that can be touched has these, in both looks, from tokens only:

| State | Button to press | Second button (a line) | Field | Option of a question | Checkbox / switch |
|---|---|---|---|---|---|
| At rest | orange, on its 4 px edge | `--outline`, ink words | `--outline`, no fill | `--line-2`, card fill | `--outline` / grey track |
| In use (focus) | the phone's focus ring | the same | `--outline-on` + ring, inside `--ctl-on`, icon ink | the same ring | the same ring |
| Pressed | sinks 3 px onto its edge | 2 % smaller | (no press) | 2 % smaller | fills at once |
| Chosen / on | | | | ink line + ring, key filled | `--primary` fill, dark tick |
| Not ready, but answers | an outline (`--outline`), words `--ink3`: a tap shows what is missing (the forms) | | | | |
| Cannot be pressed | Check before a choice: a flat grey block (`--surface-3`) with words that can be read (`--ink-off`, 4.6–4.9 : 1) | dimmed to 50 % | | dimmed after the answer | |
| Waiting | the page's "please wait" card over everything, softly, from 180 ms after the tap on (3.320.0: a step that ends sooner never shows it; no other tap is taken meanwhile); the button does not spin | | | | |
| Right | green button after a right answer | | `--good` line, `--ok-tint` | filled green, ✓ | |
| Wrong | neutral button after a wrong answer | | `--field-bad` line, `--bad-tint`, one 4 px nudge | red line, ✕, never moved | `--field-bad` line when it is asked for |

- A press, by what the thing is (3.22.0: on every page). The buttons and the cards that get smaller in `--t-press`, all the rest on the quick spring (`--t-quick`, 3.318.0, §7):
  - a thing on an edge sinks onto it: the orange, green and neutral buttons, a chapter panel, a review card (these two in two layers: the foot lies still, only the face moves, 3.318.0);
  - a flat control or card gets 2 % smaller: second buttons, options, topic rows, course rows, badges;
  - a row inside a list, and a small round button, change their ground (`--surface-2`): nothing moves in a list;
  - the two hexagons of the You tab (`.prof-gear`, `.pf-me`) also grow under the finger (3.306.0, §7), and so does the open cover's Back (3.312.0), the only round buttons that do;
  - words alone dim to 55 %.
  (The directive asked for "scale down" on every button; the orange one keeps its sink because it is the one thing
  with an edge, and shrinking it would shrink the edge too. Rows and options used to sink 2 px with no edge to
  sink onto.)
- Two things look alike only if they do alike. Sign in before its fields are right is an outline because a tap on it
  answers (it shows what is missing). Check before a choice cannot be pressed at all, so it lies flat and faint
  (3.32.0, Brilliant's: `--off`, words `--ink-off`, no line, no edge; WCAG exempts inactive controls from contrast;
  3.32.1, the owner: about 25 % fainter than Brilliant's, and on every button that cannot be pressed, of any kind:
  light `#F5F5F5` / `#D2D2D2` (1.4 : 1), dark `#1A1A1A` / `#3C3C3C` (1.6 : 1); the block 23-25 % and the words 28-29 %
  closer to the page in L*), and
  rises when there is a choice.

## 2. Colour roles (tokens in `index.html`, `:root` and `[data-theme="light"]`)

| Role | Token | Dark | Light | Used for |
|---|---|---|---|---|
| Brand action / current / progress / selected | `--primary`, `--cta` | `#FF8D23` | `#A3520A` text, `#FF8D23` lines and button fill (3.175.0, Brilliant's brick orange) | main button, current item (e.g. the subject), progress bars, switches that are on, the "?" in a figure |
| Selected / passed panel ground, the subject glow | `--done-bg`, `--path-done` | `#261E15` | `#F7F0E8` | 3.178.0 (the owner, 10 Dec 2026, on Brilliant's navy): grey first, only a faint orange tint over it, so the colour is felt, not seen, and words and pictures read easily (was `#2A1502` / `#FEF4EA`) |
| Panel inner shade (light) | `--pn-shade` | | at most 4.5 % black at the bottom edge (was 11 %), the faint body unchanged (a press changed the corners until 3.318.0: now no colour at all) | 3.179.0 (the owner, 10 Dec 2026): a grey panel's inside must stay clearly lighter than its #E5E5E5 border, so the border and the inside read apart (edge #F4F4F4 against #E5E5E5) |
| Panel inner shade height | `--pn-shade` | bottom .41 to 0 over 6 px, top .2 to 0 over 2 px | bottom .045, top .03, same heights | 3.180.0 (the owner, 10 Dec 2026): the shade rises only as high as its border is thick (the 6 px lip at the foot, the 2 px line on top; was about 60 % of the panel), on an eased curve, (1 − t)^2.5, so no eye can tell where it ends |
| Chapter bar | `--bar-track` (empty), `--primary` (filled) | track `#494949` on the `#141414` panel | track `--fill-2` | 3.181.0 (the owner, 10 Dec 2026, Brilliant measured on his phone): the bar on a Topics panel is 140 x 4 px on every phone (it grew with the phone), its fill the same height as its track; no shadow on it or under it (Brilliant has none: the brown at the fill's round end is the two colours meeting) |
| Panel inner shade, softened | `--pn-shade` (a `box-shadow`) | `inset 0 -3px 6px -2px rgba(0,0,0,.42), inset 0 0 3px rgba(0,0,0,.3)` | the same at .07 and .05 | 3.182.0 (the owner, 10 Dec 2026, his zooms: the band's start and end could be seen, and it stopped short at the round corners): two inner shadows that follow the panel's own round corners, a blurred one rising from the lip about as deep as the lip (6 px) and a thin one from every border about as deep as that line (2 px); the blur gives a soft fall at both ends, so no line shows where it begins or ends; no straight gradients any more |
| Panel lines and shade (3.188.0) | `--pn`, `--pn-line`, `--pn-shade` | inside `--bg` (no grey), line and lip `#333333` (as before 3.187.0), a soft 3 px shadow hugging the line on both sides, outside and inside (`0 0 3px` and `inset 0 0 3px`, black at 70 %; 45 % from 3.189.0, the owner: lighter) | inside white, line and lip `--edge` (#E5E5E5, as before), no shadow: plain | 3.188.0 (the owner, 11 Dec 2026): 3.187.0's #4C4C4C and #B2B2B2 were measured from zoomed pictures and read far too dark on the phone; the lines go back to their earlier light contrast (the subject tiles with them). At night the panel has a soft shadow on both sides of its line; by day it stays simple |
| Panel inside at night (3.190.0) | `--pn` | `#141414`, the page's own colour (3.324.0; §0 row 34) | white on white | 3.190.0 (the owner, 11 Dec 2026, Brilliant's Courses page measured at normal size): Brilliant's panel is grey #1C1C1C on a #141414 page at night, its line and lip #333333; by day white on white with #E5E5E5 lines; no shadow at either edge. 3.187.0's 'no grey inside' came from zoomed crops and is undone |
| Panel shadow (3.191.0) | `--pn-shade` | none | none | 3.191.0 (the owner, 11 Dec 2026): no shadow at the panel's line, day or night, exactly as Brilliant's (its edges are clean at normal size); this removes 3.188.0's night shadow |
| Reward | `--gold` | `#FFD84D` | `#8A5A00` (fill `#FFC400`) | XP, streak (lit), badges |
| Correct / done | `--good` | `#2FD39A` | `#0B9468` | right answer, passed, "done" ticks |
| Wrong answer / error / destructive | `--wrong` (panel `--wrong-soft`) | `#FF453A` (panel `#2C1A1A`) | `#D92D20` (panel `#FDECEA`) | the wrong option, the result panel after a wrong answer, review marks, form errors, delete |
| Everything else | neutral greys | `--ink` `--ink2` `--ink3` on `--surface*` | | |

- Text in three levels only: `--ink` (main), `--ink2` (secondary), `--ink3` (hint, locked).
  Coloured text is only for links (`--primary-ink`) and the meanings above.
- Glyphs on a coloured fill use dark ink `#141414` (contrast). The one exception is the light theme's red, where the ✕ is
  white: 4.8 : 1, against 3.8 : 1 for dark ink. On the dark theme's red, dark ink stays (5.4 : 1).
- A chosen option (before Check) is the flame: its border and `--done-bg` tint (3.32.0, the owner's word; 3.24.0 had a grey
  ring because orange was Check's, and Check is the neutral ink now). The ✕ / ✓ marks carry the meaning for colour-blind
  students.
- A wrong answer is shown on the option (its red border and ✕); the sheet under it is neutral grey (3.32.0, as Brilliant's
  "Incorrect"), never red or amber. Amber was tried in 3.13.0 and dropped: it measured only ΔE 9.5 from the brand orange.
- A right answer's sheet is the one vivid moment of a set (3.32.0, measured on Brilliant: light `#D3F5DD` with a
  `#29CC57` button, dark `#0D3A1B` with `#2DCC5A`).
- **3.41.0, the leaf, and back (3.42.0).** The owner found the green dull and sent a photo of a young leaf in the sun
  (measured `#CFE916`, a lime). 3.41.0 put it on the sheet, Continue and the right option. On the phone it looked dull
  in its turn (an olive sheet in the dark look, white words washed out on the lime), so 3.42.0 went back to Brilliant's
  green, one step brighter, the owner's way (the shade the research favours):
  - the same hue (137°) and saturation as 3.40's, more light: brighter colours are felt as more pleasant and more
    saturated ones as more exciting (Valdez and Mehrabian 1994, people's own ratings), so a brighter shade that keeps its
    saturation keeps both; a pastel one (tried, `#59EB82`) loses the excitement;
  - light: the sheet `--right-sheet` `#CFF8DB`, Continue `--right` `#2DE060` on `--right-lip` `#18B348`, "+10 XP"
    `--right-ink` `#0E7C3A` (4.6 : 1);
  - dark: the sheet `#0E4520`, Continue `#2FEB64` on `#25B84E` (3.313.0; it was `#1C9E42`), the XP `#6CF294` (7.8 : 1);
  - the right option and a game's right answer in the same family (the owner, 3.41.0: one colour from the answer to
    the sheet): fill `--right-sheet`, border `--right`;
  - its ✓ white on `--right-lip` (§0 7, FINAL);
  - Continue's words white (`--on-right`, the owner, 3.40.0): 1.8 : 1 light, 1.6 : 1 dark (brighter green, fainter
    white: the price of the brighter shade, chosen knowingly; Brilliant's own is 2.6 : 1);
  - the set's dots keep `--win` (§0 4, FINAL), the 3.40 green.
  - What is learned: a brighter green and white words pull against each other; and a colour is judged on the phone, not
    on a screenshot. Which green moves students most is measured on students (how fast they tap Continue, how many sets
    they finish), not chosen in advance.
- The action orange is `#FF8D23` (3.175.0, the owner: Brilliant's brick orange, measured; before it `#FF9F0A`, the logo's flame, which keeps its own `--logo-flame`). A suggested `#FFAB00` measured ΔE 2.9 from it, which is the same
  colour to the eye, and it sits closer to the reward gold.
- Gradients are not used, except the skeleton's passing light.
- **One ground at night (3.297.0, the owner, on Uber's app):** the page, the bottom bar, the phone's top bar and the ground (the splash too, until 3.300.0)
  beside the app on a tablet are all `#141414` (3.324.0, the owner, 31 Dec 2026: "as dark as Brilliant's"; `#1C1C1C` before), a neutral grey (no blue, no red). A panel, a sheet, an option (`--surface`) is that same
  ground, told by its border alone (§0 row 34; 3.300.1); the inside of a chosen or not-ready control `--off` `#222222`, faint; edges `--edge` `#363636`; the keypad's
  panel `#262626`, its keys `#363636`. By day nothing changed: the ground is white.
- **The logo and the opening are plain (3.300.0, the owner, 22 Dec 2026, on Uber's opening):** by night a black ground `#000000`, the lamp and
  the name white, `#FFFFFF`, as bright as Uber's (3.303.1, the owner: "not grey, pure bright"; the lamp was `#B4B4B4`); by day the opposite, a grey ground `#D9D9D9`, the lamp and the name black. No flame colour, no glow. The phone's top bar has
  the ground's colour while the splash shows. The icon on the phone's home screen and the manifest are the night's (black, white lamp): an installed web
  app can give the phone only one icon and one start colour. The icon's lamp is 55 % of the tile's design box (3.305.1, the owner; §0 row 36). A changed icon gets a new
  file name (`-e` now): Chrome takes a new icon only from a new address. The tab's icon follows the phone's look.
- Contrast: normal text ≥ 4.5 : 1, large text and icons ≥ 3 : 1, in both themes.

## 2b. Two looks, one design (3.20.0)

Dark and light are the same design. Neither is made from the other by turning colours round.

- **Only tokens differ.** Every box, size, weight, space and every motion is the same in both looks. A rule of a
  component names tokens, never a colour; a colour that is right in one look only gets two token values, not a second
  rule. (Sign-in pages: checked, no colour is written into any of their rules.)
- **Light**: an off-white page (`--bg #F2F2F2`), white surfaces, charcoal ink, shadows soft and few (under cards only;
  no button has one). A control that is only a line (`--outline`) must show on the page and on a sheet: 3 : 1 on both
  (`#8A8A8A`; dark `#757575`). In use it goes to `--outline-on` (`#5E5E5E`; dark `#A0A0A0`), never to ink.
- **Dark**: charcoal page, lighter charcoal surfaces, off-white ink, no shadows: a surface is lifted by its grey.
- **Orange** is not one value: the button's fill is `#FF8D23` in both looks; orange words and thin marks are lighter on
  dark (`#FFAA5C`) and deeper on light (`#A3520A`); the drawings' shades #FFCB9C, #FF8D23, #CC6A0C, #663300; the logo's flame is `--logo-flame`. Orange is for the
  brand, the button to press and links. An icon that only shows a state (the eye of "show password") is ink, not orange.
- **The dim behind the sign-in sheet** is `--scrim-soft`: 50 % black on dark, 40 % on light, so the brand stays readable
  above the sheet. It covers the whole page, top edge included.
- **Changing the look** (Settings, or the phone going from day to night):
  - It is set in one frame: nothing fades by itself while it changes, so no part is still on its way from the old
    colour (before 3.20.0 a field's border took 180 ms and a button 220 ms while the rest changed at once).
  - On a screen that is showing, the whole page then dissolves into the new look in 200 ms. With "Reduce animations" or
    the phone's reduce-motion it just changes.
  - What was typed, an open sheet and the cursor stay. A page with chapter pictures is drawn again, because they are
    drawn for one look.
- Tested: on ten sign-in screens and states every element has the same place, size, type and motion in both looks;
  after a change of look the page is, pixel for pixel, the page of a fresh start in that look.

## 3. Type ("IOPET Sans": English and numbers in Plus Jakarta Sans, Hindi in Noto Sans Devanagari)

- 3.14.0: Plus Jakarta Sans replaced Noto Sans for English. Noto's Latin comes from the Open Sans family, which half the web
  uses, so buttons read as "default". Plus Jakarta Sans is geometric, has a tall x-height and tabular figures. Its English
  is drawn one step heavier than the CSS weight asks (400 → its 500, 600 → 600, 700 → its 800): its own 400 is thin on a
  cheap screen in the sun, and its 700 looked light beside the Hindi. The Hindi stays Noto Sans Devanagari 400/600/700.
- 3.145.0 (the owner, 6 Dec 2026): every Hindi letter in Tiro Devanagari Hindi (`tiro-hi.woff2`), one weight (Regular) for every
  weight, sizes and places unchanged. FINAL, the owner, 6 Dec 2026.
- 3.38.3: one more Hindi file, `noto-hi-450.woff2`, for the question's words (`--fw-q`). It is the 450 instance of the
  very font the other three come from (Google's Noto Sans 2.015, its Devanagari part): drawn at 400 and 600 from that same
  source, it matches IOPET's own two files pixel for pixel, so the 450 is the same design, one quarter of the way to 600.
  A 450 asked of the old three would have drawn 400. The splash waits for it with the others, so a question never shows
  in a stand-in font.
- **3.159.0 (the owner, 7 Dec 2026): the app's English letters are Figtree** (SIL OFL, `figtree-400..800.woff2`), the free face nearest Brilliant's CoFo Sans (its slanted t, its open S), in place of Plus Jakarta Sans. Each weight is Figtree's own: 400 Regular (small words light and sharp), 450 Medium (the question), 600, 700, 800/900 ExtraBold. Hindi stays Tiro.
- 3.44.0 (the owner chose T3, 20 Nov 2026): the CSS weight 700 is drawn in Plus Jakarta Sans' own Bold (`pjs-700.woff2`,
  Fontsource 5.3.0 like the others), not its ExtraBold: the titles in the 800 face read as bold-and-cheap ("chunky"). The 800
  face stays for 800–900 (the celebration title, figures). The practice pages (`.page.practice`: a set, a game, a paper)
  keep the drawing they had through `'IOPET Q'`, the same files under another name with 700 → the 800 face, because the
  question and its bold words are FINAL (§0 6–8). The Hindi files are unchanged.
- All eight files: 223 KB, OFL (see `OFL.txt`).

| Token | Size | Spacing (3.44.0) | Use |
|---|---|---|---|
| `--fs-cap` | 12 | `--ls-cap` .1em | small CAPS labels only, weight 700 (MADE IN INDIA, chips, eyebrows); 11 until 3.14.0 |
| `--fs-xs` | 13 | `--ls-xs` +.025em | meta lines, hints, footnotes, small counts |
| `--fs-sm` | 14 | `--ls-sm` +.02em | secondary text, text that is read (FAQ answers, Privacy, Terms: line 1.6), small links |
| `--fs-md` | 15 | `--ls-md` +.015em | body text, menu rows, an FAQ question |
| `--fs-lg` | 17 | `--ls-lg` +.01em | buttons, options (four short ones too, 3.53.0), card and list titles, nav labels, a game's keys (3.53.0) |
| `--fs-xl` | 20 | `--ls-xl` 0 | every page's and sheet's heading (3.320.0, in Roboto Slab), question text, section titles, Hindi chapter names, result titles, a typed answer and a letter tile (3.53.0) |
| `--fs-2xl` | 24 | `--ls-2xl` −.015em | big stat values (screen titles until 3.320.0) |
| `--fs-3xl` | 28 | `--ls-3xl` −.018em | the Welcome's title with the logo |
| `--fs-doc` | 36 | 0 (Roboto Slab) | a document's large line only (3.47.0, the owner) |

- **One heading (3.320.0, the owner, 25 Dec 2026: "all headings in the text of End the session?, everywhere at once"; FINAL, §0 row 61).** The name of
  every page and of every sheet is **Roboto Slab 500, 20 px** (`--font-head`, `--fs-xl`, line 1.25, no letter spacing): beside a Back
  (`.sub-title`), on a page without one (`.h1` Progress, `.hi-t`, `.au-title`, `.auth-title`, `.sum-title`) and on a sheet (`.m-title`).
  They were IOPET Sans 700 at 20, 24 and 28 px. Beside a Back the capitals' middle stands on the arrow's line, 34 px down (24 until 3.334.0)
  (within 0.2 px; until then it was 15 px lower); the arrow and the page under it stay where they were; a line under the title
  stays close to it. A new page or sheet takes its heading from this one rule, never its own size or font. Hindi letters are not in
  Roboto Slab and stay in Tiro Devanagari Hindi. Not headings, so not in this rule: the chapters' names on their pictures, the
  result's word (§0 row 20), a finished set's big line, a document's parts (§0 row 24), the Welcome with the brand's name in it.

- **Spacing by size (3.44.0, the owner: "the smaller the text, the more room between its letters").** Every rule that sets
  a size sets the spacing of that size with it (`font-size:var(--fs-sm);letter-spacing:var(--ls-sm)`); CAPS labels take
  `--ls-cap`, a CAPS line of 14–17 px .05em. Not the words on action buttons (`--ls-btn`, FINAL 1), not the practice pages
  (FINAL 6–8), not drawings (`svg`). The values are Material 3's curve (12 px +.033em, 14 px +.018em, 57 px −.004em) and
  Brilliant's own text measured in IOPET's font (its reading text ≈ 15.5 px at +.014em, its bold list titles +.01–.02em,
  its small CAPS +.11em). Hindi: Chrome keeps the headline (shirorekha) of a word joined with the spacing (tested); very
  old phones were not tested.
- **A document is read, not boxed (3.45.0, the owner, after Brilliant's About page).** Privacy and Terms (`docPage`): no
  cards and no borders; a large line on top (28 px), each part a 24 px heading and short paragraphs at 17 px in the ink,
  line 1.6, 56 px between parts. Boxing text that is read to fit more in less room makes it harder to read (the owner).
  Tap groups (menus, settings, the FAQ list) keep their edge. Illustrations and a hand-drawn mark come later; the mark must
  look drawn by a student with a marker, not a perfect shape.
- **3.46.0 (the owner):** a document's name is its title and its date the line under it; the large line ("Your data stays
  yours.") is the door into the text: centred, just above the first part, 84 px from it, 112 px below the date. The large
  line and the part headings are in **Roboto Slab 500** (`rs-500.woff2`, Fontsource 5.3.0, Apache-2.0,
  `LICENSE-Roboto-Slab.txt`), the voice of a document, as Brilliant's About page sets its headings in a serif; only there
  until 3.320.0, when every page's and sheet's name came to it too ("One heading", above). The words of every other screen stay in IOPET Sans.
- **3.148.0 / 3.149.0 (the owner):** in every document the part headings are **Times New Roman Bold** (Tinos, its metric twin,
  `tinos-700.woff2`, where the phone has no Times) and all the words of the text are **Roboto Slab 400** (`rs-400.woff2`),
  lighter so a long read is easy; a heading's first paragraph stands 28 px below it. The large line keeps Roboto Slab 500.
- **Sign-in (3.46.0, the owner):** "By continuing, you agree to our Terms of Service and Privacy Policy." stands above the
  ways in, centred, so it is read first; the tick box is gone (it was one more step; pressing a way in after the line is
  the agreement). 3.47.0 (the owner): "Continue with email" is dressed like "Continue with Google" (white, its envelope
  beside the words; 3.48.0, the owner: Gmail's own multicolour M in place of the envelope, as Google's G); the owner will come back to this page. The ways in breathe, grouped by what they are (the owner: they
  read as one crowded box): the line, 40 px, the two buttons 12 px apart, 16 px, the guest way, 24 px, the foot; the group
  rises into the empty middle and the brand stays centred in what is left (fits a 320 x 568 phone).
- **3.47.0 (the owner):** the large line is "Your data / stays safe." on two lines, 36 px (`--fs-doc`, the one size above the
  scale, for a document's large line only: the owner asked for 25 % more). Under a heading, 20 px before its first paragraph
  (room to breathe). **The hand mark:** the owner drew a loop with a tick round a word on a screenshot; it is traced from his
  own stroke (potrace), so its wobble, its open start and its tick are his (`HAND_MARK`). The loop is fitted round the word
  with the air his had; the tick keeps its shape and its place on the loop's corner; the flame's orange (`--logo-flame`),
  bright on dark. One mark on a page, on the one word that matters ("safe").
- **Fewer words (3.45.0):** 46 lines across the app say the same in 36 % fewer letters: one idea a sentence, the point first,
  nothing the screen already shows, no technical names outside the Privacy policy (Morkes & Nielsen 1997: concise text
  alone, 58 % more usable). Sign-in: "By continuing, you agree to our Terms of Service and Privacy Policy."
- **Lines that break well (3.44.0):** titles, card titles and short descriptions use `text-wrap:balance` (no lone word on a
  second line: "Class 7 to / 12" was); a range such as (A–Z) never splits at its dash (`escName`: a word joiner after the
  dash). Phones without `text-wrap` simply wrap as before.

- No other sizes. Icons keep their own sizes. Text inputs stay at 16 px (iPhones zoom in below that).
- Weights (3.44.0): 700 for titles of 20 px and more and for big values; 600 for every word or number of 17 px and less that stands out (card titles, labels, counts, an FAQ question; the owner: the card titles were "chunky"); 600 for the words on buttons (`--fw-btn`, with `--ls-btn` .01em between the letters: §0 1; 700 and .03em from 3.295.7 to 3.309.0); 400 for body. CAPS labels keep 700.
- **A question is read, not glanced at (3.38.0; 400 in 3.38.2; 450 in 3.38.3, FINAL, the owner, 19 Nov 2026: §0 6).** Its
  words (`.q-text` in a set and a paper, `.rv-q` in Review) are `--fw-q` 450: a little fuller than the regular 400, far
  lighter than 600; they were 700. The English and the numbers in it stay on the 400 face (Plus Jakarta Sans 500).
  - **Why:** Hindi joins letters (क्ष, ष्क, द्या, ह्न) and hangs marks above and below the line. At 700 their small
    openings fill in and the letters run together. At 400 every opening stays clear, and the question's own bold words
    (कथन:, निष्कर्ष:) stand out at 700.
  - **Its place above the options** comes from where it sits, its size (20 px, the options 17 px) and the room around it
    (§12.17), not from weight.
  - **Why not 600 (3.38.0):** IOPET's Noto Sans Devanagari 600 file is drawn almost as heavy as its 700, so 3.38.0
    changed almost nothing that could be seen. The comparison that chose it was wrong: its 600, 550 and 500 samples were
    taken before those fonts had loaded, so they showed the phone's own fallback font. Checked again with each file
    loaded on its own: 700 and 600 nearly the same, 400 clearly lighter.
  - **The lesson:** before a picture of a new weight, wait for that face itself (`document.fonts.load('600 20px "IOPET
    Sans"', 'क')`), not for `document.fonts.ready`, which was already settled.
  - **Research:** type designers and India's UX4G guide keep bold for short headings and use regular or medium for text
    that is read. The peer-reviewed evidence for Devanagari weight on screens is thin, so this is the practitioners' rule.
  - **Brilliant:** it sets short English prompts bold. Hindi is denser than English, so IOPET takes its own rule here.
- Case: buttons and titles in sentence case ("Continue with Google"); small labels in CAPS.
- Hindi lines get line-height ≥ 1.5.

## 4. Space, shape, depth

- Page side padding 24 px (16 on the sign-in, registration and reset pages and in sheets). The gap between blocks is
  16 px, and 24 px between groups.
- 8 pt grid (3.15.0, sign-in first; 3.23.0: every page): every margin and padding is a multiple of 4, and of 8
  wherever it separates two parts (4 and 12 only inside a part or between small things).
  Fields 56 px high with 8 px between field rows; a form's message row 24 px; small links 40 px drawn, 48 px to touch.
  The scale: 4, 8, 12, 16, 24, 32, 48. 1 and 2 px are allowed as a nudge of the eye (an icon on its line, a title and
  the line under it). Anything else is counted by the check (§10). Eight lines stay off it on purpose: the logo's own
  lock-up, the figures inside questions (their wrapping belongs to the questions), and four that are half of a thing's
  own size (they centre it) or the 3 px a pressed panel gives back.
- Radius, one family: 12 (`--r-sm`, a small thing inside a control), 16 (`--r-btn`, every control: buttons and, since
  3.21.0, fields, which had 14), 18 (`--r-md`, options, rows, review cards), 24 (`--r-lg`, cards, panels, sheets),
  32 (`--r-xl`, the hero card), pill for chips, tags, handles and bars.
- Depth comes from a 3–5 px darker bottom lip on pressable things (buttons). Pressing
  sinks it (translateY 3 px, lip 1 px). There are no drop shadows on a page, in either look (3.29.0, §12.13);
  only what floats over the page (a sheet, the busy card) casts one.
- Touch targets are ≥ 44 × 44 px (`--tap`). 3.22.0: the segment buttons (37), text links (40) and "Why?" (40) are 44 now.

## 5. Buttons (the ladder)

| Kind | Look | Examples |
|---|---|---|
| Primary | orange, 48 px, round ends (3.40.1), dark text, a 4 px edge, full width where it is the screen's one action | Start, Create account (a finished set's Next set and Start are the neutral Continue, 3.313.0; 3.32.0: Check is the neutral ink, §12.15) |
| Result / acknowledge | green button after right; neutral button (light grey in dark, near-black in light) after wrong and on reward moments | Continue, Finish |
| Secondary | a line on what it stands on (`.btn-sec`, `.btn-line`: `--outline`, 48 px (3.40.1), ink words (Skip: `--ink-skip`, the ink at 75 %, §0), semibold; 3.22.0: on every page, it was a filled white button with a shadow in some places), or a quiet text link under the primary | Continue with email, Skip, Cancel, Quit, Change exam and date, Sign out |
| Not ready (§1c, §12.7) | one look for every primary button that cannot go on yet (3.24.0): a flat grey block (`--surface-3`), a faint `--line-2` line, `--ink-off` words, no edge. A sign-in button in that state still answers a tap (it says what is missing). A second button that cannot be pressed: dimmed to 50 % | Sign in before valid input; Check before a choice; Back up now while it runs |
| Text link (§12.6) | `--ink2`, 15 px, semibold, 44 px to touch, no underline; inside a sentence it takes the sentence's size, bold. Orange (`--primary-ink`, `.link.acc`) only where it moves you between accounts (3.24.0: it was on Cancel, Close and Copy too) | Forgot password?, Continue as guest, Review answers; orange: Create account, Sign in, I already have an account |
| Icon button | 44 px circle, `--line-2`, no shadow | ✕ close, ‹ back, flag (report), − + |

- **The size of a button's word (3.313.0, the owner, 24 Dec 2026: "measure everything, make a rule, then finalise it").** The size
  belongs to the button, never to the word:
  1. Every button's word is 16 px, `--fw-btn`, `--ls-btn`: Skip (4 letters) and Continue with Google (20) alike, in every course.
  2. A long word is never made smaller, a short one never bigger. No "…", no tighter letters, no narrower face.
  3. A word that does not fit: first say it in fewer words; if it still does not fit it takes a second line, at the same size, and
     the button grows with it. (At 320 px only Delete for ever does, beside Cancel; from 360 px up none.)
  4. Two buttons side by side: the same size, the same height.
  5. A button that cannot be pressed keeps its word's size and place; only the colours go.

  What it stands on, measured on the owner's phone (3 px to a css px), Brilliant's own buttons:

  | Where | Word | Letters | Height of its capitals | Size, face |
  |---|---|---|---|---|
  | The course page | Start / Practice / Unit mastered | 5 / 8 / 13 | 38.2 px in all three | 18 px on 52 |
  | A lesson, the quit panel | Continue / Keep learning | 8 / 12 | 33.1 / 33.0 px | 16 px on 48 |

  Two sizes, by the place of the button; never by its word. IOPET's buttons are all 48 px tall, so ours is one size, 16.
- At most one primary per screen. In a pair the way back stands left and the way forward right (§12.2: Skip | Check,
  a sheet's two buttons stand one over the other, §12.2 "Every sheet as the Quit sheet"); the orange goes to the one the app recommends. In a dock the minor one takes about 1/3;
  in a dialog both halves are equal. Stacked: the primary on top, the second under it, text actions last, 12 px from it
  (3.22.0: Skip and Check touched; a stronger rule had set the gap to 0 since 3.12.0).
- Every button is 48 px (`--h-btn`) with round ends and its words in its middle: 3.40.1, the owner, so that every
  button of the app is the question's (§5b), one family (3.22.0: 56 px with 16 px corners; before that 53.5, 56 and 58).
  Small buttons inside a card (Share, the pay buttons) are 44, round too. Fields stay 56 px with 16 px corners.
- A page's one docked button (`.sm-dock`: a chapter's Practice, a summary's Next set, Review's Done; a celebration's
  Continue) stands as Brilliant's does: 16 px from the sides, 20 px over the bottom.

## 5b. A question's bottom buttons: Brilliant 1:1 (3.40.0, the owner)

The owner (19 Nov 2026): the words on Skip, Check, Continue and Try again are short; a 56 px button for them is more than
a premium screen needs. Copy Brilliant, learn why, then make it our own.

**Brilliant, measured** on the owner's phone (360 x 790 css, 3x; the owner's screenshots and two screen recordings):

| | Brilliant | IOPET before | IOPET now |
|---|---|---|---|
| Height (the lip apart) | 48, a 4 px lip | 56 | **48** |
| Shape | round ends | 16 px corners | **round ends** (`--r-pill`) |
| Skip | 86 wide | 32 % (100) | **86** (12 px sides inside) |
| Skip to Check | 12 | 12 | 12 |
| Sides: Skip and Check | 20 | 24 | **20** |
| Sides: the sheet's Continue / Try again | 16 | 24 | **16** |
| The lip's foot over the bottom of the screen | 16 | 12 | **16** (the button 20) |
| Continue's words on the green | white | dark | **white** (3.40.0; `--on-right` since 3.42.0, 1.8 : 1 on the brighter green, §2) |

**Why Brilliant does it:**
- 48 is the comfortable touch target (Google's Material guidance 48 dp; Apple's 44 pt). A button no bigger than a finger
  needs keeps the eye on the question.
- Lifted 16 px off the bottom edge: the edge is the phone's own gesture zone (swipe up for Home), and taps there are the
  least sure (Hoober).
- Skip is small and Check takes the rest: the main action gets the room.
- Round ends make a button's edge look inset, so a 16 px Continue lines up with the 20 to 24 px of what is around it.

**What IOPET keeps of its own:**
- The words on the buttons are §0 1 to 3. Measured again on the owner's phone (3.313.0): Brilliant's Keep learning and
  Continue are 16 px on a 48 px face with a 4 px edge, and so are ours.
- **The sheet** has a little more room than Brilliant's, because it holds more (the title, the XP, Why?, the flag, the
  button): 24 px above the title, 20 px between it and the button (Brilliant 16 / 16). The sheet is 156 px; the dock
  keeps 88 px above Skip / Check so the page does not move when it comes. On a phone 720 px tall or less, the 3.39 room
  (16 / 16, the dock 76) is kept, so a question with a figure still fits.
- **The flag** is not a first action: it is as quiet as the X (Brilliant's is #9F9F9F). As quiet to the eye, not by number (3.314.0, the
  owner; §12.13 "Consistency is for the eye"): the X's own grey stood 1.7:1 on the green sheet, the X 2.6:1 on its page. `--flag` is
  see-through, so it stands about 2.5 to 3:1 on every sheet; the try sheet keeps its own `--try-x`.
  Its right edge stands on Continue's right edge, as the word's left on its left (3.314.0, the owner; it stood 8 px inside).
- **One line in the head** (3.314.0, the owner: "100 % visual perfection, 0 % irregularity"): the word, the ?, the + and the XP stand on one line,
  by the middle of their capitals; so do the flag and the replay's arrow. Each line of letters is held by its foot (`.qr-head .fb-title:before`,
  a strut of .85em in a box of 1em), not by the line's own box: a phone rounds that box its own way, and it set the XP .5 px, the + 1 px and,
  on a 2x phone, the ? .8 px too high. The + is .05em over the number's foot, its middle on the figures' middle, and close to them, as one word.
  A Mark's number stands on its round the same way (`.mp-no`). The XP is whole from its first picture on, with motion and without (3.340.0; it counted up from +0 before).
- **The animation** was already Brilliant's: Check greys at once; about 120 ms later the sheet rises in about 250 ms
  (IOPET 280); Continue or Try again stands exactly where Check stood. The ghost Skip / Check the sheet slides over now
  stands exactly on the real ones at every width (on a 320 px phone it stood 8 px off since 3.32). 3.340.0 (the owner, on a newer
  recording of Brilliant): the button does not come with the sheet any more, it stands where Check stood and the sheet comes behind it
  (§7c, "The panel in motion").
- **Contrast, the owner's choice**: white on the green is 2.1:1 (Brilliant's too), under the 3:1 asked of large words.
  (3.42.0: on the brighter green, 1.8 : 1 light, 1.6 : 1 dark, §2.)
- **3.40.1, the owner: every button of the app** in this family (the sign-in buttons, a chapter's Practice, the paper's
  Start, the sheets' pairs such as Keep going / Quit, Sign out): 48 px, round ends (§5). Brilliant does the same
  everywhere (measured: the lesson's last Continue 48 px, 16 px sides; Review with Koji / Skip review 48 px, 20 px sides).

## 6. Components

- **Bottom dock**: the main action area of a screen. It is anchored to the bottom (sticky), on the page colour. A set's
  Skip and Check (3.54.0, the owner): pinned, with no colour behind them (§12.19).
- **Result panel** (quiz): slides up from the bottom and is tinted by the result (green-soft after right,
  wrong-soft after wrong, grey after a skip). Row 1: icon + "Correct!" / "Not quite" / "Skipped" + "+10 XP" + flag. Row 2: the
  explanation (open after a wrong answer or a skip, behind "Why?" after a right one). Row 3: one
  result button.
- **Reward moment** (end of a set): the chapter art in a soft glow, one word (Perfect! / Well done! / Set complete),
  then three stat blocks with their icons: the share right (`83%`, with `10/12 RIGHT` under it), the time, and the XP
  (which counts up once from 0). No sentence of counts. What the set earned follows as small chips, then UP NEXT. The dock
  holds the next set alone at full width, with "Review answers" and "Practice this again" as quiet links under it. ✕ means
  later. On a short phone (height ≤ 700 px) the art and the gaps shrink so that UP NEXT shows above the dock.
- **Review answers**: a two-column grid of question cards. Each card shows its number, a mark (green ✓ / red ✕ / grey ›,
  repeated on the card's bottom lip) and the start of the question. If the set repeats one question line, the card shows
  the options instead. A tap opens a sheet with the whole question, your answer, the correct answer and the explanation;
  ‹ › go through the set and Done closes it. The counts (✓ 10 ✕ 1 › 1) sit on top.
- **Daily streak moment**: after the day's first set, full screen: the flame, the count, one line, this week's days
  (lit = practised, today bold), one grey line, a neutral Continue. It shows once a day, after the Mark celebration if
  there is one.
- **Form errors** (sign-in, registration, reset; 3.14.0): nothing moves and nothing shakes.
  - 3.19.0 a field has three states, told by its border and a faint tint, never by an icon (the green ticks are gone):
    grey = not yet right; green (`--good`, `--ok-tint`) = right; muted red (`--field-bad`, `--bad-tint`, quieter than
    the green) = left wrong or sent wrong, never while typing. The ring's width says which field is in use, its colour
    the state. A field that turns wrong gets one 4 px nudge sideways (260 ms, once, none with reduce motion) and, when
    it was left wrong, a 15 ms knock. The words stay in the message row. Sign-in forms only (see §7).
  - 3.19.0 the form's button, not ready: no fill, the field's outline (`--outline`), text `--ink3` (5:1). Ready (every
    field right): the orange button, as before. Grey = not ready, green = right, muted red = wrong, orange = go.
  - 3.18.0 a field is part of the surface it sits on: no fill of its own, a 1.5 px border that can be seen
    (`--outline`, 3:1 on the sheet and on the page in both looks). On a tap or Tab it pops out 1.5 % and back (250 ms,
    transform only). No pop for a wrong field, for the app's own focus when the sheet opens, or with reduce motion.
    Orange stays the button's.
  - 3.21.0 in use (the owner: no aggressive white outlines): the border goes to `--outline-on` with a 1 px ring of the
    same (2.5 px of line at 6.4 : 1; it was 3.5 px of ink), the inside one step lighter (`--ctl-on`: `#303030`, white
    in light), the icon in ink, fading in 180 ms (`--t-state`). Right and in use: the ring is green. Corners 16.
  - 3.21.0 the new password's strength line shows only once something is typed. Empty, it was a grey line under the
    field that said nothing.
  - 3.17.1 sign-in: "Forgot password?" sits right under the password field, right-aligned; the message row comes after it.
  - 3.15.0: the words are in ONE message row of the form, under its last field, always there (24 px, fixed height),
    so the fields can sit 8 px apart. It says what the first wrong field needs, in red (`--wrong-ink`), one line, never
    wrapping; with nothing wrong it is the new password's grey hint ("At least 8 characters", "Good", "Strong"), or
    empty. Every wrong field still turns into the panel, so the eye finds it.
  - The wrong field itself becomes the panel: `--wrong-soft` fill (burgundy in dark, pink in light) with a red border.
  - Email (3.15.0): `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`, no `..`, no `.` or `-` at the start or end of
    the domain. That pattern lets `gmail.co` through (`.co` is a real domain), so a well-known mail service (gmail,
    yahoo, outlook, hotmail, rediffmail, icloud, live) must be written in full: `gmail.co`, `gmail.con` or `gmial.com`
    gets no tick, and the row offers "Did you mean …@gmail.com?", which one tap writes in. `yahoo.co.in` and the like
    are right.
  - A message about the whole form (wrong password, no internet, too many tries) floats 12 px above the form, in space
    that is already empty: above the sheet, or above the form of the page. It is the same panel as a wrong answer:
    `--wrong-soft`, a red ✕ circle and ink text. On a very short screen it may cover the title, never a field. It goes
    away at the next try or when the sheet closes.
  - A tap on the inactive button marks every wrong field and puts the cursor in the first one. The fields are
    `aria-invalid`, and the first one is described by the message row, so a screen reader hears both.
- **Sheet**: for choices and short info over a page. It is dimmed behind and rises 300 ms. Its grab line is a real strip
  (full width, 44 px high) and it is the sheet's control (3.14.0):
  - 3.21.0 the line is a hint, not a headline: 36 × 4 px in `--ink-deco` (2.5 : 1 in both looks, as on the phone's own
    sheets; it was 40 × 5 at 3.5 : 1), and what is under it starts 24 px below it (it was 15). The same on every sheet.
  - 3.17.1: while the line is held it is 40 % wider, a little thicker (4 → 5 px) and one step brighter (`--ink3`),
    180 ms on the swift curve, with a 10 ms knock; it goes back when let go. Transform and colour only; nothing around
    it moves. (3.21.0: on every sheet, not only the sign-in one.)
  - Drag it and the sheet follows the finger, and the page behind gets lighter.
  - Let go past a third of the sheet's height, or with a flick, and it goes down (140–280 ms). Any less and it settles back
    (260 ms, no bounce). Pulled up, it gives a little.
  - A tap on the strip, on the dimmed page, or Back also closes it.
  - The sign-in sheet has no title and no ✕: the title only repeated the Sign in button, and the line already says "pull
    me down".
  - The brand stays whole above the sign-in sheet (3.15.0). When the sheet opens, the logo, the name and the line move
    into the middle of the free space above it (and above a message on it), 16 px clear of each edge, and get smaller
    only if they must; with almost no room (a keyboard) they fade out. Transform only, on the sheet's 300 ms curve.
- **Sign-in foot** (3.20.0): MADE IN INDIA leads (CAPS, bold, `--ink2`); Privacy follows, quieter: a 14 px green shield
  and the word (CAPS, semibold, `--ink3`), with no frame round it (the hairline pill of 3.14.0 is gone). Both stay 12 px,
  the smallest size of the scale; the touch area of Privacy is 48 px high.
- **Ways to sign in** (3.20.0): one column. Each mark sits in the same 24 px box and each line of words starts at the
  same place, so the Google "G" and the Gmail "M" (3.48.0; the envelope before) stand exactly under each other; the block is in the middle of the
  button. 3.21.0 the two are one family in both looks: the same size, corners and line; Google is the filled one (white,
  dark letters), email the same shape as a line on the page. No shadow (light had one under Google, and white behind
  email, so the two looked like different parts). Guest: words only, `--ink2`.
- **Consent** (3.21.0, the owner's directive 9.6; built, and off until there are Terms of Service: `CONFIG.TERMS`): a
  20 px box and the sentence "By continuing, you acknowledge that you have chosen to proceed and agree to our Terms of
  Service." between "Continue as guest" and the foot, 16 px from each. The box is empty at every visit; ticked it is
  filled like a switch that is on. Until it is ticked none of the three ways in goes on: a tap points at the box (muted
  red line, one nudge, "Tick the box to continue."). "Terms of Service" is the accent and opens the terms.
- **Confirm your email, Check your email, You're all set** (3.21.0): the same page as Create account. They were the last
  three pages in the older look (a centred card with a shadow, a "← Back" pill, a filled second button, orange links).
  A mark, the title, one line, the numbered steps, the small print, then the buttons in the thumb's reach. The back
  button is the round one on every page.
- **A message is glass, small and short** (3.321.0, the owner, 30 Dec 2026): exactly the cover's patches (§0 row 48: `--cv-gl`, blur 14 px, no line, no
  shadow; the page's own colour where a phone cannot blur), the page's ink, 36 px tall. A few words, understood at once: what happened, or the one
  thing to do; never two sentences where one will do. At the top it stands 56 px down, between the header and the question. The fade is on the glass
  itself, never on its parent (a parent that fades takes the blur away).
  A message stands on a plain page in a clearer, lighter glass (`--ms-gl`: 16 % white in the dark, 8 % ink in the light, blur 10 px), for no photo shows through it there; over pictures (Home, Topics, a chapter, the open cover, the picture pages, the DP of Edit profile scrolled under it) and over a sheet it is the cover's glass. On a page with a heading beside Back it stands 40 px down, in the free room under the heading (3.332.0, the owner, 2 Jan 2027).
- **A message** (toast) comes at the top where the bottom of a page is its buttons: in a question, and on every sign-in
  page (3.21.0). It never lies over a button.
- **Card**: `--surface`, 1 px `--line`, radius 24. The current item gets an orange border and a deep orange
  tint. A done item gets a green tick, and its label stays at full ink. A locked item is dimmed with a lock.
- **Chips**: small CAPS labels, used for state only (TODAY'S PRACTICE, NEW).
- **Nav**: 4 tabs, labels at `--fs-lg`; all four have the owner's solid marks (§12.13, "Sharp edges"). The active tab has its icon on a grey pill and a bold label.

## 7. Motion

| Token | Duration | Curve | Use |
|---|---|---|---|
| press (`--t-press`) | 120 ms | swift | a finger down: a button sinks, a flat control gets 2 % smaller, words dim |
| press down (`--t-press-dn`) | 90 ms | swift | 3.251.0 (the owner, 14 Dec 2026): every tap on a button, light or firm, presses it fully, and its work starts the moment it is fully down: a finger that leaves sooner keeps it down (`.prs`, the same look as its `:active`) until 90 ms have passed; a longer press works as it is let go. 3.252.0 (the owner, 14 Dec 2026, chosen from four prototypes, 40/50/70/100 ms): once fully down it stays down 70 more ms (`PRESS_WAIT`), then its work starts as it rises. (3.248.0 made a light tap do nothing; the owner took that back in 3.250.0.) Motion off and the sign-in buttons: a tap works at once 3.253.0 (the owner, 14 Dec 2026, on Brilliant's): pressed, a button goes down its whole 4 px edge (`translateY(4px)`, `box-shadow:0 0 0`), no edge left under it (it went 3 of 4 px). |
| a keypad key's way up (`--t-key`) | 40 ms (60 until 3.317.0) | swift | as its finger lifts; down at once, and down for 50 ms at least (`PAD_MIN`), so the lightest tap is seen (§0 row 12) |
| a text under a finger (`TEXTS`, `WORDS`, `textDown`) | 40 ms (`T_KEY` = `--t-key`) out, 40 back | leave (even) | 3.327.0 (the owner): every text that is tapped goes into the ground with the touch and comes back as the finger lifts, gone until 50 ms from the touch at least (`PAD_MIN`), as a keypad's key; its work does not wait, and a finger that drags lets it come back (§12.6) |
| a waiting ring's turn (`--t-spin`) | 800 ms | linear | 3.282.0 (the owner's pick A): the small ring that turns in Check during its 100 ms wait. |
| state (`--t-state`) | 180 ms | swift | one thing changes colour: focus, right, wrong, not ready → ready, a handle held |
| fade (`--t-fade`) | 200 ms | standard (`--ease-std`, `cubic-bezier(.4,0,.2,1)`) | a thing appears or goes in place: the dim behind a sheet, a message |
| pop (`--t-pop`, `--ease-pop`) | 250 ms | spring k 400, c 28, m 0.8: 1.9 % overshoot | a tapped chip or field (out 3 % and back); a quiz option and the right answer no longer (3.56.0, colours only) |
| sheet (`--t-sheet`, `--ease-sheet`) | 280 ms | spring k 400, c 35.8, m 0.8: critically damped, no bounce | sheets (from 100 % below), the brand above the sign-in sheet, the progress bar |
| quick (`--t-quick`, `--ease-quick`) | 200 ms, 90 % in the first 100 | spring k 1500, c 77.5: critically damped, no bounce | 3.318.0 (the owner, "as Brilliant's"): what the finger touches: a chapter panel, a review card, a row, a tile, a round or word button. `run` is the same spring with a longer end (280 ms), for a subject's page |
| tab (`--t-tab`, `--ease-tab`) | 150 ms | `cubic-bezier(.4,.2,.6,1)`, fitted to ten taps in the owner's recording of Brilliant | 3.333.0: a tab of the bottom bar: its pill's width and strength and both tabs' colours, one pace for all (§12.13, "The bottom bar") |
| page change (`pageOut()`; soft: `--t-soft`, `--ease-soft`) | 300 ms, 90 % in the first 200 | spring k 400, c 40: critically damped, no bounce; both pages from the tap on | every page to every page, the four tabs too (below) |
| one question to the next (`qTurn()`; `--t-soft`, `--ease-soft`) | 300 ms, 90 % in the first 200 | the page change's spring | 3.340.0: the next one slides in from the right over the one that is left, which gives way a tenth to the left (§7c, "The panel in motion") |
| an answer's panel (`qRise()`, `qReason()`, `qGo()`) | comes, and goes to its other height, in 280 ms (`--t-sheet`); goes in 200 (`--t-fade`) | the sheet's spring; going, leave (even) | 3.340.0: behind its button, which stands still (§7c, "The panel in motion") |
| a page out of its mark (`markMove()`; `MARK_IN`, `MARK_OUT`) | 300 ms open, 260 ms shut (400 and 340 until 3.306.1) | `markPace()`: up to speed in the first fifth, then even, a soft stop, no bounce | Settings and Edit profile, out of their hexagon on the You tab and into it again (3.306.0, below) |
| a mark grows (`swell()`; 22 % of `--t-rp-tap`) | 110 ms | standard | the You tab's two hexagons under a finger: to 1.15, as the Training's replay button (3.306.0); the open cover's Back too (3.312.0) |
| the replay's round (`rpRoll()`; `TR_RP_MS`) | 500 ms, 640 at the most | `rpPace()`: the hexagons' pace, from the speed the arrow already has | a Training's replay tapped: its patch grows under the finger, its arrow goes once round, then the panel goes down and the answer plays (3.313.0, §0 row 30) |
| the cover's Back flies (`.pf-bk.fly`; 44 % of `--t-rp-tap`) | 220 ms | `--ease-q-out` | 3.312.0 (the owner: "it flies on like an arrow"): tapped, the arrow slides 40 px on, out of its patch, and the patch fades behind it from 100 ms on. The sheet sets out at the same tap: nothing waits for the arrow. None with motion reduced |
| the sheet over the cover (`way()`; the You tab) | 90 % in 350 ms (a tap's 42 %), in 260 (every other way) | critically damped springs, no bounce, from the thumb's own speed | up and down between the cover and the picture (3.299.0). Since 3.326.0 only places and opacities move, all of it drawn beforehand, played by the compositor (§12.2, "Nothing is drawn while the sheet moves") |
| words into a mark (`ME_IN`, `ME_GO`) | 220 ms, the page starts at 150: 450 ms in all | the same pace | "Edit profile" slides into its rolling hexagon and is gone (3.306.1, below) |
| look change | 200 ms | `linear` | light ↔ dark on a screen that is showing: the whole page dissolves (see §2b) |
| celebrate | 600–1000 ms, once | | reward moments, count-up numbers; they never block the next tap; it goes in 240 ms, its confetti still falling (3.320.0) |

- 3.16.0 springs: the curves are the real spring, drawn once at start as CSS `linear()` (20 points) by `applyEase()`, so
  the compositor plays them and no script runs per frame; an old browser keeps the cubic fallbacks in `:root`. The
  owner's first spring (320 / 22 / 0.8) overshoots 5 % and needs 300 ms to settle (at 250 ms it is still 4 % off, a
  visible jump), so small things use the tuned pop and sheets never bounce (5 % of a sheet is ~19 px).
- 3.298.0 **page change** (the owner, 22 Dec 2026: "nothing may move from its place", no wait after the tap, as smooth as
  iOS; in place of the 6 px rise of a screen and the 10 px sink and rise of a tab, 3.17.0):
  - One fade for every page and tab, in every course. 3.318.0 (the owner, 25 Dec 2026, his pick of three, "as Brilliant's"): the new page, whole and in its
    place, comes in one piece over the one that goes, both on the soft spring (it was 130 ms, the new page under the old one). Nothing slides, no blur (a blur of a whole page stutters on cheap phones).
  - The two overlap, so no frame is empty.
  - It starts at the tap: a row (`.menu-item`, the Achievements strip) opens its page or sheet at once (it waited 110 ms,
    3.295.8). Its grey is still seen: on the page that fades out, or under the sheet.
  - **No wait at a tab** (3.315.0, the owner, 24 Dec 2026, who had filmed it beside Brilliant's: "take the delay off all four tabs"). The change is
    as it was, picture for picture; only the wait before it is gone. The tap wrote and laid out the whole next page (Topics has some 2,900 parts)
    before the bottom bar could answer. From the finger up to the bar, in NMMS on a processor slowed four times (medians): Topics 175 → 57 ms,
    Progress 115 → 45, You 65 → 47, Home 55 → 45.
    - **The two long tabs, Topics and Progress, stand ready** (`rdyRun()`): built beforehand in short steps, only while nothing goes on (no finger, no
      glide, no sheet, no motion of a page, never on a question), and unseen: not drawn, not touched, not read aloud, not found, nothing in them moves. The tap only shows them.
    - **Never an old page.** At the tap the page's words are written once more, and the page that stands ready is shown only if it is word for word
      the same, for the same look, width and motion setting. If not, it is built at the tap, as before.
    - A browser that cannot keep a page unseen and yet laid out (Chrome before August 2020, an iPhone before iOS 18) builds both at the tap, as it always did (`rdyTry()`).
    - The boxes the pages lie in are four and always the same: with each box that came or went the browser worked out every part of every page again.
    - One thing is not as it was: opened far down, Topics has its subjects' row in its place at once (it slid there while the page came).
    - One tap on a tab is enough (§12.18): also while the page still glides, right after a pull on the You tab, and though the finger slides a little.
    - A long page added to the tabs later goes on the list (`RDY_TABS`). At rest the app does nothing at all: a new page may not break that.
  - **The tabs in motion** (3.341.0, the owner, 2 Jan 2027, on a recording of Brilliant's tabs: "how smoothly each page comes as its icon is tapped: no lag, no flicker, no flinch; every
    tactic, made to fit our application"). How a page comes, the one fade, is as it was (measured once more, it is Brilliant's own curve). What lies round it is new, in every course:
    - **Ready under the finger** (`upDown()`, `upMake()`, `.scr-up`). The finger that comes down on a tab, or on a Back that leads to one, has its page made ready and drawn, over the page that
      is seen, at an opacity nobody sees; it takes no touch. The mark under the finger answers first: the page begins after that picture. As the finger lifts the page is only let be seen. A finger that slides off leaves nothing behind, and it is never an old page (as above).
    - **Heard as the finger lifts** (`tap1Up()`), not at the phone's own click a picture later: the four tabs and every mark at the top.
    - **A change turns round half-way** (`pageOut()`, `--o-at`). Between tabs nothing is waited for: each tap sets its page out at once, from what is seen just then. The page that was coming goes,
      one that was going comes back in its own place, others go on by themselves, each at its own strength; they lie on one another in the order they came. The last tap counts. The phone's Back in
      the middle of a change does the same. (Until then a tab tapped within 300 ms waited, its page was left out if another tap came, and a change cut short ended in one picture.)
    - **A page that only comes or goes has no work inside it.** No rule may reach into a page by the class of its box (`.scr-in`, `.scr-out`): the browser would look at each of its 2,900 parts again, in
      the tap. What moves inside has a class of its own (`.qi`, `.qo`, `.from-sp`, `.pf-go`). The page that is left is not laid out again (only with a phone's keyboard open, or from one question to
      the next), and the ground of every page is one plain colour: a see-through gradient that nobody saw lay over it, and was drawn over the whole length of a long page.
    - **New data comes without a jump** (`paint('soft')`): from the cloud, or as the app is opened again. What has not changed is not touched: nothing is drawn, no motion begins again, a glide goes on.
      What has changed comes over the page that stands still under it, in the page change's time, at the same place. (Not on You, whose cover is one picture: there it is drawn at once.)
    - **The open tab tapped once more** (`pageTop()`): its page runs to the top as it runs to a part (below). It stood there in one picture before.
    - From the finger's lift to the first picture, in NMMS on a processor slowed four times, the twelve ways from tab to tab, each four times: 133 ms on average before, the slowest way 211; now 64, the slowest 93.
    - One thing of Brilliant's is not taken: there a page opened from a tab sinks straight down at its Back. Here it fades: nothing may move from its place (§0 rows 17, 68, 69).
  - **One piece** (3.318.0, in place of "what matters comes first", 3.301.0, where a page's quiet parts came 120 ms after the rest): no part of a page
    comes by itself, so the eye has one thing to follow. Only out of the opening splash the old order stays, calmer: the list in the CSS under
    `.from-sp`. The bottom bar goes and comes as one piece too: its tab stays marked while it goes and is marked already when it comes.
  - **Only what the finger touches answers** (3.318.0, the owner: "only the thing the animation is for reacts; as little movement as possible"). Under a finger a
    thing glides, on the quick spring, never jumps, and nothing outside it moves. A chapter panel and a review card go down in two layers over a foot that
    lies still. A tab: the colours change and the pill opens from its middle, the old one shuts into its own (3.333.0, 150 ms, §12.13 "The bottom bar"); no ring, no flash. Not changed: the big buttons (row 25 and the press
    above), the answers (colours only, 3.56.0), the keypad's keys, the three glass marks on the cover (row 41).
  - **A subject tapped** (3.318.0): the page and the tiles' row are put in their new place at once and are only seen to come there: the page runs up to
    1200 px of the way in 280 ms, however far the part is, the row slides its tile to the first place in 200 ms, the line under it never moves, and on
    the way no other tile lights up. A second tap on the way goes on from where the page is seen. Only `transform` moves; nothing is painted or laid out on the way.
  - **The one exception: a page out of its mark** (3.306.0, the owner, 24 Dec 2026: "the Settings icon grows and the page opens from right there
    and closes right there"). Only the You tab's two hexagons, in every course: Settings out of `.prof-gear`, Edit profile out of `.pf-me`.
    - Under the finger the hexagon and its patch grow to 1.15 as the replay button does, and stay so while the finger rests; a finger that
      slides off lets them go back and nothing opens.
    - Settings opens at the tap, with no wait: the patch, which has the page's own ground, grows from where it stands into the page. It is
      round at first and its hexagon grows with it; the hexagon goes as the page's words come (never both loud); the You tab lies still
      under it and fades. No shadow, no dimming, no colour.
    - Edit profile: first its words go in (3.306.1, the owner: "no need to wrap the whole text round it; as the icon rolls the text goes from
      right to left and is rubbed out, from 2 to 4 px before the place where it rolls, as if it went into something and ended there"). The
      hexagon rolls to the left in its place, half a turn, and stays where it is; the words slide left with the patch's right end. Their last
      4 px before it they fade, and they are gone just before its corner: no letter ever touches it or lies on it. As the last ones go, the
      page opens out of the round patch that is left. (3.306.0 wound them round it.)
    - **Ultra smooth, short, nothing heavy** (3.306.1, the owner: "it feels a little laggy; it must be ultra smooth, and take no more time than it
      needs"). Only `transform` and `opacity` move, so the phone's compositor plays all of it by itself: no `clip-path`, no `filter`, no size,
      nothing painted anew on the way (nor the bottom bar, 3.306.2), and a busy app cannot hold it up. The round window is four discs and two bars in the page's own ground
      with the page on them, and a veil in the same ground takes the You tab away (3.306.0 cut the window with `clip-path`, and the whole page
      was painted again in every picture: that was the lag). It sets out within the tap itself (3.313.0, the owner:
      "0 % lag"): its pieces are made ready, unseen, while the finger is down, and the page is built just after the first picture, as it is not
      seen before a third of the way (until then the tap built the page first, and the motion waited for it). Any later motion of a whole page keeps to this.
    - Back (the arrow, the phone's Back) takes the page into the same mark, wherever it then stands; the mark is there, whole, as the page
      arrives. Back while it still opens takes everything back the way it came, from the very place it had come to, the words too. No tap
      counts until the page stands.
    - A page that did not come out of its mark (the text link "Edit profile" under the name) comes and goes by the one fade.
    - Reduce animations or the phone's reduce-motion: nothing grows, rolls, slides or opens; the page just changes. On a phone whose browser is
      from before mid-2020 (no `KeyframeEffect`) both pages come and go by the one fade.
  - Opacity only, on the compositor. The page left keeps its scroll, takes no taps, and is gone at
    the end (Topics and Progress stay ready as they were left, 3.315.0). It needs no View Transitions, so old phones get the same.
  - The bottom bar stays as it is between two tabs; it goes and comes with the page, in the page's own times, its tab marked all the way. The soft edge at the
    top of a page (`.phone::after`; Topics and You have none) goes and comes the same way (3.320.0, it was one picture). The app opened again without its opening shows the bar together with the page. With a page out of its mark it has no fade
    of its own: it lies under the veil as it is, its tab marked, and goes and comes with the You tab (3.306.2). The mark at the top left
    carries over as before (§12.18). One question to the next has a way of its own (3.340.0; §7c, "The panel in motion").
  - Each tab keeps its place (per profile): coming back to Topics opens it where it was left; a second tap on the tab runs
    to the top. Taps wait 300 ms, as on every screen; a tap on a tab waits for no other tab's page (3.341.0).
  - With "Reduce animations" or the phone's reduce-motion the page just changes.
- Anything that answers a touch is done in 300 ms or less.
- Only `transform` and `opacity` animate, except colour transitions on one element.
- **A blur that grows is not made on the way** (3.326.0, the owner, 31 Dec 2026: "smoother"): it lies ready drawn in a few steps, one over the other, kept drawn while the page lies still, and only their
  opacity moves. So with every large thing that moves later: ready before the finger lifts, then only carried. The three small marks on the cover are the one exception; their blur goes in whole pixels (§12.2).
- **Nothing changes in one picture** (3.320.0, the owner, 25 Dec 2026, on two recordings of a sheet that shut with a flash: "there can be many such glitches
  in the app; find them all, make each one smooth, smoother than iOS; not a grain of a mistake"). The app was filmed page by page, 60 pictures a second, in
  both looks and both courses, at 320, 360 and 412 px, with motion on and reduced, and each picture in which something stepped was looked at. What came of it is the rule for all that is built later:
  - **What changes goes on from what is seen.** Its colour, line, shadow and strength go over in `--t-state`; what moves glides from where it stands, as big as it stands
    there. A page drawn anew looks first at what stood on it (`trSeen`, `gLooks`) and goes on from there; where it can, it is not drawn anew at all (`optsPick`, `segPick`).
    A second tap on the way turns round from that very place.
  - **What leaves goes out over what comes** (`--t-out`, `--ease-leave`), never before it: the words of an error line (`over()`), the heading and the button's words in the
    DP editor, a sheet, the "please wait" card, the celebration, a message (toast) that another one follows.
  - **What makes room, glides** (`--t-sheet`, `--ease-sheet`): the questions of Help under an answer, a paper's question over its Submit sheet. A sheet that grows by its error line
    keeps its buttons where they are; what stands over the line goes up in `--t-state`.
  - **A moment plays once.** A page drawn again stands there finished, never empty (a set's last page was empty after Review answers).
  - **With motion reduced** (the app's switch or the phone's) nothing of this moves, and all of it ends whole; a colour may still fade. The question's own motion stays as §0 and 3.223.0 have it.
  - **Left at once, on purpose**, so not to be "repaired": a finger down on anything; the word and the icon of the tab that is tapped; the press of a Topics panel (§0 row 22); the
    question a finger on the dots opens, and a paper's Next (§0 row 18); Check's face as its answer comes (§0 row 31) and its colour as it gets ready, before it rises (§0 row 29);
    a number counting; Review's Correct / Wrong filter. (Until 3.340.0 also the ?'s words and the sheet's new height as a reason opens or folds: at the owner's request they go softly now, §7c.)
  - `check.js` looks at the most of it in the browser, in both courses, with motion on and reduced ("no small glitch", "a sheet closes without a glitch"). A glitch found later gets its look there.
    Not filmed: what needs the real server (signing in, the lists of Admin), and a phone's own keyboard. All of it was filmed in a computer's browser, not on a phone.
- One thing shakes, asked for by the owner: a sign-in field that turns wrong is nudged 4 px once (3.19.0). A wrong quiz
  option shook once from 3.32.0; since 3.56.0 (the owner, Brilliant's) it only fades, and a game's wrong piece only turns
  red: an answer is told by colour, the knock and the sound. Nothing else moves to show a mistake (3.14.0).
- Nothing loops forever except loading indicators (the spinner, the skeleton's light). 3.16.0: the locked chapter's lock
  no longer shines every 2 s; it shines once, in 300 ms, when tapped.
- "Reduce animations" (in-app `.calm`) and the phone's reduce-motion turn movement off and keep fades.

## 7b. Senses: sound and touch (3.16.0, the owner's Phase 3)

Every moment goes through one table, `SENSE`, and one call, `sense('…')`, so a moment changes in one place.

| Moment | Sound | Haptic |
|---|---|---|
| select: an option chosen, a tab, a menu chip | none | 10 ms knock |
| correct: Check, right | the owner's sound (3.43.1, §7c): a sweet run over three soft pulses that grow | `[14, 126, 20, 120, 30]`: on the three pulses, each a little longer |
| wrong: Check, not quite | a soft, low double thud with no pitch (3.43.0), 12 dB under the right one | two quick knocks `[20, 50, 20]` |
| complete: a set's summary appears | C5-E5-G5 | `[15, 30, 15]` |
| milestone: a Mark passed | the celebration's notes | timed with the celebration |
| refuse: a locked chapter, Sign in too early | none | `[28, 40, 28]` |
| fail: the network fails during a step the student started | none | one 60 ms pulse (never for a background sync) |
| confirm: a pack unlocked or given | none | `[16, 70, 28]` |
| go: Continue and every button that is as Continue, as the finger comes down (3.331.0, the owner) | a short, clean tick, exactly the recording's (3.338.0) | none |

- The right and the wrong sound are the owner's, kept inside the app as 16 kHz WAV (42 KB together, decoded once when a
  set opens). A keypad key is a recording too (3.323.0, 29 KB; §0 row 32). The others are made by the app (Web Audio
  oscillators). Only learning moments and Continue (below) make a sound; a tab, a
  row, a menu and a Back never do.
- **Continue is heard (3.331.0, the owner, 2 Jan 2027, on a recording of a Continue he finds clear and clean: "for every button that is as Continue, on any page";
  "exactly this sound, nothing extra").** Every course, every page and sheet.
  - Which: the one button that takes the student on, in Continue's place or look: Continue, Finish, Start, Practice, Done, Next set, Save, OK, Keep going, a paper's Next, the
    sign-in's own (`GO_BTNS`). Not Check (its answer has its own sound), Skip, a second button (Quit, Reset), an option, or a button that is not ready.
  - When: as the finger comes down, as in the recording; once. Only while the phone's sound still sleeps (the first tap of all) is it heard at the lift. Before sign-in too.
  - What (`GO_WAVES`, 3.338.0; the owner, 2 Jan 2027, on a recording of it once more: "copy exactly this sound, exactly, and a little louder"): the recording's whole tick, nothing
    added and nothing left out: two faint, higher touches, its 2 kHz knock 5.5 ms after the start, and the quiet rest that dies away under it in 45 ms. Measured from the four
    recordings the owner sent and drawn by the app, the recordings are not in it: 99.9 % the same wave, as near to each of them as they are to each other. 1.6 times as strong as
    in the loudest of them (+4 dB, about 30 % louder to the ear): top .255 of full scale. Straight to the phone, as a key (the limiter cuts so short a sound); what else sounds
    steps back to .7 under it for 8 ms, so that no loud sound of the app goes higher with it than alone (counted at every moment of each).
  - How it came to that, all on 2 Jan 2027: a first, longer one with a metal note under the tick was "cheap" for "the extra tone". 3.331.0 was the recording's knock with a little
    bass under it. Then one without bass and without the two high touches, smoother and never live. Then the recording's own, exactly: sharper than that smooth one (DIN 45692:
    3.3 acum, it was 2.2), as the recording is.
  - `check.js`, "Continue is heard", touches the buttons in every course and listens to the sound.
- "Sound effects" and "Vibration" in Settings switch them off. Before sign-in the defaults (on) apply.
- iPhones have no vibration in the browser; a cheap phone's motor may not feel 10 ms (test on the phone).
- **Skeleton**: where content is on its way (a new phone's first backup; a pack's papers downloading), grey blocks in its
  shape (`--fill-2`) with one soft light passing every 1.2 s; still with reduce motion. Actions keep their own waiting
  state: a skeleton is never used for a button press.

### 7c. The right answer: its sound and its beats (3.43.0, the owner)

**What Brilliant does (measured on the owner's three screen recordings, 19 Nov 2026):**
- Right: one 0.41 s sound, the same every time: four or five wooden notes about 90 ms apart, peak -12 dBFS. Half its
  energy sits between 100 and 300 Hz: a warm body, not a bell.
- Wrong: no pitch at all, a soft "shh" of noise, 11 dB under the right one.
- No suspense: the sound starts within ~0.1 s of Check, with the green; the sheet rises in about 250 ms; Continue lights
  last.

**IOPET's (the owner chose it by ear, 20 Nov 2026, after three rounds):**
- **Now (3.262.0, the owner chose by ear from a prototype, 14 Dec 2026): the 3.43.1 sound below felt aggressive, a horror "dham-dham"
  with its vibration, and is gone (its recording too).**
  - **Right, since 3.338.0 (the owner, 2 Jan 2027, on a recording: "copy exactly this sound, nothing extra, 100 %; only a little louder, to suit our sounds"):** every right answer
    the student gives, everywhere: a soft knock, then four pairs of notes that rise (D#3 F4, A#3 C5, D#4 G4, A#4 D5), one about every 90 ms, each with its tiny tick, over in .45 s.
    Measured from the recording and drawn by the app (`OK_WAVES`), 99.5 % the same wave; the recording itself is not in the app. Its loudness is the owner's pick, B of three:
    3.2 times the recording's (+10 dB), top .78 of full scale, straight to the phone. One light touch, as before. (A first one with other notes, in the recording's manner, was
    not what the owner wanted.)
  - Right, from 3.262.0 until 3.338.0: B2, three soft rising notes G5 C6 E6 (80 ms
    apart, a faint octave on the last) over one round low note that swells in once (C3 + C4 sine, 60 ms attack, ~650 ms); no
    pulses. Felt as one light touch (10 ms), no longer three.
  - Shown, every answer the app shows by itself as it turns green (a Skip, a second miss, the replay; a set and every
    Training): A, two soft bells C6 then E6 (90 ms apart, ~450 ms), no vibration. After a second miss on options it waits
    500 ms, for the miss's own sound to end.
  - The XP's coin comes after either: as the XP lands, 540 ms after the answer is drawn (3.340.0: `--q-xp` + `XP_LANDS`; 1000 ms from 3.261.0 on). The right answer's sound has faded by
    then (−49 dB and less from about 550 ms on), so the two do not mix (measured in the app's own sound, not judged by ear).
- Before (3.43.1 to 3.261.0):
- Right (3.43.1): a sweet rising run, E4 G4 C5 E5 G5, 70 ms apart, that ends on a soft C major chord (the win), over
  three soft low pulses that grow: C2, E2, G2 at 0, 140 and 280 ms.
  - The run is the sound. Its notes are round: a soft octave for warmth, very little of a mallet's woody "clack".
  - The pulses are a feeling behind it: 8 dB under the run, a slow attack (no click, no hit), no saturation.
  - Each pulse is a little stronger and higher than the last, so the whole sound rises to its top note (-12 dB at the
    start, -7 dB at 280 ms). Nothing hums after it.
  - -13.5 LUFS, peak -1 dBFS, almost nothing above 3 kHz: full, never shrill.
  - Our own notes, in our own order and key: no recording of anyone else is used.
- 3.43.0 had two drum beats, "dham-dham", 6 dB louder than the run and loudest at the very start. On the phone the owner
  felt them as a blow, a punishment, as if a mistake had been made. A held low tone before that read as a horror "hmm".
  A reward must rise to its peak, not open with it.
- Wrong: a soft, low double thud with no pitch, 12 dB under the right one (Brilliant's idea, our own sound).
- Not taken:
  - thin bells: they ring like a warning and tire the ear (the owner);
  - a suspense lead-in before the reveal. It would have to play for wrong answers too, or it would give the answer
    away, and the owner found it was too much motion: tiring, not exciting.

**The beats** (T = the Check tap; a phone plays a sound about 60 ms late, so what is seen is set to land on what is
heard):

| T | heard | seen |
|---|---|---|
| 60 ms (`--q-ans`) | pulse 1 | the card's border and words go from the flame to the green (`--t-fade` 200 ms, colours only; 3.56.0, Brilliant's: the spring from 96 %, the ring of light and the sparks are gone); the ✓ is drawn and its disc fades in round it (`--q-mark`, `--t-fade`; Brilliant's, 3.55.0); the sheet starts to rise (`--q-sheet`) |
| 60 ms (`--q-sheet`) | pulse 2 | the panel sets out and rises behind the button, "Correct!", the ? and the flag on it (280 ms). The button is a grey Continue from now on, in Check's grey and in its place; Skip fades and takes no tap (3.340.0; from 3.263.0 on the sheet came whole, a lit Continue with it) |
| 260 ms (`--q-go`) | | the panel has come: its button lights and rises 4 px, as a Check that gets ready (`--t-rise` 100 ms); from now on it takes a tap (3.340.0) |
| 340 ms (`--q-xp`) | its own coin, as it lands | the XP rises 24 px to its place (`--t-xp` 300 ms on the soft spring), whole, without a bounce (3.340.0; at 1000 ms from 3.261.0 on, where it popped and counted from +0 to +10 in six steps). All is over about 640 ms after the answer is drawn |
| 1000 ms (`--q-try`) | | a first miss only: the answer tried, which took the Try-again colour at once (over `--t-rise`, 100 ms), lets it go and fades to grey (§0 row 23) |

**The panel in motion** (3.340.0, the owner, 2 Jan 2027, on a recording of Brilliant: "that smoothness, that hierarchy; not exactly as theirs, but as premium. In my app everything comes
with a bang"). In every course, a set's questions, games, Learning cards and every Training alike.

- **Why it felt like a bang**, measured picture by picture: the brightest thing, the green button, flew up with the panel; all of it came in one moment, then nothing for 700 ms, then
  the XP popped; the ? changed the panel's inside and height in one picture; between two questions the page was empty.
- **Brilliant's**: Check turns grey where it stands; the panel rises behind it in about 230 ms; then the button turns green and comes up 4 px; the XP floats in last, 630 ms in all. At
  Continue it goes back the same way, and the next question slides in over the one that is left.
- **The rules**, for every panel of an answer now and later:
  1. The button is the still point. It stands where Check stood, and the panel comes and goes behind it.
  2. One thing leads to the next, in this order: the answer's colours, the panel, the button's light, the XP. Each sets out as the one before comes to rest, so there is no hurry and no gap.
  3. The brightest thing comes last. A button that is not lit is not there yet: it takes no tap (§12.19, "A double tap").
  4. Each thing slows down into its place and never goes past it.
  5. The way out is the way in: at Continue the button turns grey in its place (80 ms), the panel goes down behind it, and out of that same grey come the next question's Skip and Check.
  6. Only `transform` and `opacity` move. While the panel moves, its ground is a part of its own under the button (`.mv`); once all stands it is one piece again, and nothing is seen to change.
- **The ?** (`qReason()`): the panel goes to its other height, and its words with it, on the veil's own curve (§0 row 14); what goes is gone (80 ms) before what comes can be read, so no
  word lies on another. The same back. Its state when open, the ?'s own motion and the veil are as §0 rows 13 and 14 have them.
- **One question to the next** (`qTurn()`): it is written in the tap itself and slides in from the right over the one that is left; 300 ms, 90 % of it in the first 200. The X, the dots
  and the buttons stay in their places. From 3.160.0 on the question faded out in 200 ms, and the next one came after 150 ms of empty page.
- **As before:** One more try has its own sheet and its own way (§0 rows 21, 23); across a lying tablet the panel lies beside the question and comes whole; a set's last Continue opens its last page as any page.
- **Motion off:** Reduce animations leaves the panel's own motion on (3.223.0), and the next question is simply there; with the phone's reduce-motion all of it is simply there.
- **Held against three others' rules**: Material 3 (what arrives slows down, what leaves takes half as long: 400 and 200 ms; m3.material.io, Easing and duration), Apple (brief and precise; nobody
  is made to wait for a motion seen often; Human Interface Guidelines, Motion) and IBM's Carbon (while someone works, motion stays subtle and out of the way). Ours comes in 280 ms and goes in 200.
  Its one cost: Continue takes a tap 260 ms after the answer is drawn, 160 later than before.
- Measured in a browser on a computer, not on a phone. `check.js`: "the panel comes and goes in its order".

- On the question, only colours move (3.56.0, the owner: "no extra animation, just like Brilliant"): choosing turns an
  option's border and words to the flame (`--t-state` 180 ms) with nothing that swells; a right answer turns them green;
  a wrong one fades (`.wrong`, opacity .4). 3.57.0 (the owner): its ✕ sits on a disc the colour of its own border
  (`--edge`) in the page's colour (`--bg`, 3.59.0; `--ink3` before), merged with it as the right one's mark is with its green (Brilliant's, measured: the disc
  `#303030` on a `#303030` border dark, `#F2F2F2` light, its ✕ a step off). The sheet keeps its own beats.
- 3.43.0's page dip (4 px with the first drum) was taken out in 3.43.1: with the drum it read as a blow.
- With Reduce animations or a phone set to less motion, nothing moves: the colours change at once and the XP shows its
  number (a question's own motion, its panel's too, stays on with Reduce animations since 3.223.0). Sound and Vibration have their own switches.
- A wrong answer keeps its calm: the soft thud and the knock; the option fades, nothing moves.
- The set's dots (§0 4, FINAL) are untouched: `--q-ans` stays 60 ms. 3.40's beats were Brilliant's (`--q-mark` 140,
  `--q-sheet` 220, `--q-go` 460, `--q-xp` 500 ms); 3.340.0 has that order again, sooner.
- What research says, and what it does not: dopamine neurons ramp up while a reward is uncertain (Fiorillo, Tobler and
  Schultz 2003, in monkeys; still debated). Feedback tied to success raises motivation; more feedback for its own sake
  lowered it (Kao et al. 2024). Rising pitch and major chords are felt as positive. Which sound moves students most is
  measured on students (how fast they tap Continue, how many sets they finish), not chosen in advance.

## 8. Words (copy)

- Say what happened and what to do next, in as few words as possible: "Correct!", "Not quite",
  "Continue", "Try again", "Set complete".
- Don't explain gestures or obvious controls. Don't repeat the same line on one screen.
- Settings rows get a label only. A description is allowed only when the effect is not obvious,
  and then it is one short line.
- Numbers come before words: "12/12 right", "+120 XP", "70 days left".

## 9. Process

- ES5 only in `index.html` (old phones). CI checks it.
- Change `CONFIG.VERSION` and `sw.js` `VERSION` together. CI checks that they match.
- Every UI change is screenshot before/after in dark and light, at 360 and 390 px, and goes to `main`
  through a PR.
- `node .github/scripts/check.js --design` runs the checks that need no browser (ES5, versions, the design check of §10).

## 10. The system keeps itself (3.21.0)

A rule on paper is forgotten. So the check that runs on every pull request reads the style sheet and holds it to this
file (`.github/scripts/check.js`, part 2b):

- A token that is used must exist, and the light look may only redefine tokens of the dark look. (A mistyped
  `var(--name)` draws nothing and says nothing.)
- Whatever is written into a rule instead of coming from the system is **design debt**: a space off the 4 pt grid, a
  colour, a corner, a time or a curve that is not a token, a text size outside the scale. Every such line that exists
  today is listed in `.github/design-debt.txt` (3.21.0: 317 lines; 3.22.0: 235; 3.23.0: 68; 3.23.1: 43; the sign-in
  pages have none). What is left is there on purpose: the figures' four patches, the splash, the celebrations' light,
  the sizes of pictures and big numbers, a chart bar's shape, and the eight spaces of §4.
- A line that is not on the list fails the check. So the list can only get shorter, whoever changes the app.
- 3.24.0: CI also measures the geometry of the pages it opens, in both looks (the sign-in page, the four tabs, Account,
  Privacy, Terms, Notifications, Settings, Help, a chapter, a question before a choice): every button 48 px with round ends (3.40.1; it was
  56 px with 16 px corners; 44 for the small one in a card), every block 24 px from both sides, the top-left mark at 12,12
  (3.37.0), a header 16 px over its first block, the one not-ready look, docked buttons 20 px over the bottom (3.40.1; it was
  16) (§12). It was proved to
  fail: with the sign-in pages put back on 16 px sides, it stopped the build on both looks.
- The splash, the celebrations, the sparks and the loading marks are moves made by hand (§7, "celebrate"): their times
  and curves are their own.
- A new rule: use a token, or a value of the scale. If something truly must be written out, add it with
  `node .github/scripts/check.js --write-debt` and say why in the pull request.

## 11. Where the system is, and what is next

The owner's directive names pages; these are IOPET's:

| Directive | IOPET screens | State |
|---|---|---|
| Login, email login, registration, reset | `login` (+ its sheet), `signup`, `forgot`, `sent`, `verify`, `welcome` | on the system (3.21.0) |
| Home | `home` | shared parts (3.22.0) and spaces (3.23.0) on the system |
| Courses | `course` (the chooser), `topics` (subjects and chapters), `chapter` | the same; 3.115.0 (the owner, Brilliant's courses bar measured frame by frame): the subjects' row on Topics stays pinned on top with a hairline under it (`--line-2`); each subject with chapters is one part of a single scroll, starting at its header (`data-sec`); the part you are in lights its tile at once, the row slides it to the first place and a 3 px `--primary` line stays under it (`--t-fade`, none with Reduce animations or reduce-motion); a tap on a subject goes to its part; subjects still to come keep their clock. 3.318.0 (the owner, "as Brilliant's"): the line stands still at the first place and the tile comes to it (200 ms); what is chosen lies over the plain tile and only fades; pushed by hand, the row takes the line along with its tile; every part's name comes to rest at one height, 48 px under the bar (§7). The bottom bar does not move on scroll (as Brilliant's) 3.116.0 (the owner, Brilliant's bar measured to the pixel): tiles 92x60 css with 12 between them, 2 px borders, corners `--r-sm`, the picture 30, the name `--fs-in` (16) 12 under the tile, the line under it 4 px; a soft edge (`--shadow`) under the hairline; the subject's colour (`--done-bg`) glows under the bar and fades to `--bg` by 380 px, fixed while the panels scroll over it. NMMS BIHAR above the subject's name is the button to "How the tests work" (the "info" icon beside it is gone): a capsule made as the ? button is, `--fill-2` with `--tap-tint` over it, the words in `--primary-ink`. 3.117.0 (the owner): the subject's Hindi name (`.mh-title[lang=hi]`) at 600, the English line under it 4 px closer with `--ls-btn` between its letters. 3.118.0 (the owner): the bar starts at the top (8 above the tiles), no hairline under it, only a soft edge (`--shadow`); tile corners `--r-md`, the picture 36, the name 8 under the tile; the subject's header 48 under the bar, the first panel 32 under it. 3.119.0 (the owner): the NMMS BIHAR capsule 26 tall, in glass (`--glass`, `--glass-hi`, `--glass-edge`, `--glass-sh`, backdrop blur); the subject's name `--fs-2xl`, its English line `--fs-md`; the Mock papers panel's name `--fs-md`. 3.120.0 (the owner, Brilliant's bar): the subjects named in English (MAT, Science, SST, Maths), in Inter 700 (`inter-700.woff2`, 'IOPET Label'), `--fs-in`, `--ls-2xl`; the tiles 4 higher. 3.121.0: the panels' English names in the same Inter bold (see §0 row 22). 3.162.0 (the owner): the Topics page of an exam is one part for each subject that has chapters (MAT, then Science), each with the same header and the same path, built by one builder. A part follows the Marks rules inside itself: the chapters on the go (2) and the gap before a Mark 2 are counted within the subject. A chapter with no drawing of its own wears its subject's drawing. |
| Premium | `pack`, `redeem` (and the pack card on Topics) | the same (the other chat owns packs' content; the look is ours) |
| Profile | `profile`, `account`, `goals`, `achievements`, `progress` | the same |
| Assessment | `practice`, `paper`, `paperres`, `summary`, `review` | the same; the chosen option is the owner's C (3.24.0) |
| Settings and the rest | `settings`, `notifications`, `help`, `privacy`, `admin`, every sheet, the "please wait" card | the same |

Done in 3.22.0, on every page: one button family (56 px, the second button a line), one field (the sign-in field in
the code box, the goal, the account sheets and the feedback box; the eye instead of the word "Show"), lines to their
kind, the press by kind, touch areas of 44 px, every time and curve from the tokens, secondary text of the light look.

Done in 3.23.0, on every page: every space on the 4 pt grid by what it separates (§1b): 167 lines of debt gone, 8 left
on purpose. Rows keep their height to within 2 px (a menu row 64 px, a topic row 80, a FAQ row at least 48); every
question has 0 to 8 px more room above the quiz dock on a small phone.

Done in 3.24.0 (the owner's Phase 15): the whole app measured, state by state, and the outliers brought onto one system
(§12): one not-ready look, one place for the top-left button, one place for a docked button, one text-link look, the
sign-in pages on the same 24 px sides, the rows of a section in one box, the steps of space between header, labels,
cards and sections. CI now measures that geometry on every push. The quiz's chosen option is the owner's C.

Next (each step a release, before/after in both looks, the walk after each):

1. One header for the four tabs (the owner's Zone 1: still while the tabs change): its contents need the owner's word.
2. Each page against the owner's Brilliant pictures (14 Nov 2026): Topics done in 3.26.0 (§12.10), the chapter page in
   3.27.0 (§12.11), Home in 3.28.0 (§12.12); next the You tab's stat cards.
3. Line icons onto three sizes (§12.9 L1); squircle corners (approved earlier, not built).
4. 3.29.0, the owner's UI/UX Phase 1: the icons and the panels (§12.13). Typography (Phase 1, priority 3) waits for
   the owner's word on these two.

(3.23.1: every bar, track, switch and the bar's pill take the pill corner, small tiles the small one; the switch's knob,
the message and the glyph on the red mark take their colours from tokens. Nothing looks different: 26 pictures of nine
pages are the same pixel for pixel in both looks.)

Open points (the owner decides):

- The Terms of Service are on (3.24.0, the owner's word "on kar do"): every line says only what the app does. The owner
  gave: IOPET Authority, handled by Tuntun Sanatani; refunds within 7 days of paying if the pack is unopened, within 24 hours of opening it otherwise (3.24.3); disputes in Patna, Bihar (3.24.1). Still wise: and a lawyer's
  reading. A child's tick is not a parent's consent: the terms and the privacy policy ask under-18s to use the app with
  a parent's permission.
- The phone's own font-size setting is not followed (sizes are px). Following it means `rem` sizes and a pass over
  every fixed height.
- The reference pictures arrived on 14 Nov 2026 (about 80 Brilliant screens; notes kept with the work). Brilliant is
  the benchmark, not a template: where the owner's directive says otherwise (the sign-in page: brand above the sheet,
  "Forgot password?" under the password field, "Create account" in orange) the directive wins.

## 12. Composition and consistency (3.24.0, the owner's Phase 15)

Made by measuring, not by looking: a script walks all 74 states of the app (every page, sheet, dialog, toast and moment),
in both looks, and records where each header, button, card, field, row, link and gap sits and how it is drawn. Every
rule below was checked against that record; §12.9 is what it found. CI measures the same geometry on the pages it opens
on every push (`check.js`, "each in the system"), so a page cannot drift off the system unnoticed.

### 12.1 The regions of a page

| Region | Rule |
|---|---|
| 1. The phone's own bar | the app's top 12 px fade out of the bar's colour (3.7.2; 16 px until 3.334.0: it dimmed the top of the marks' patch; 24 px until 3.307.1: it lay over the upper half of the X, of the Back and of a title, and dimmed it) |
| 2. Header | sub-page: the Back (←, 44 px) at 12,12, the X's place (3.37.0, §12.18), the title (24 px bold) on its line beside it at x = 68. Tab: its title block at 24 (still uneven, §12.9 L2). A set, a paper or the summary: the X at 12,12 |
| 3. Content | every block 24 px from both sides, on every page, the sign-in sheet included |
| 4. The action | where its kind says (§12.2) |
| 5. Bottom bar or dock | the tab bar on the four tabs; a dock where the page's action is docked |
| 6. Bottom safe area | docks and the tab bar add `env(safe-area-inset-bottom)` |

### 12.2 Where the action goes: one place per kind of page

| Pattern | When | Where | Pages |
|---|---|---|---|
| A, docked | the page is there to do one thing next | pinned at the bottom, 16 px over the edge (+ safe area); a text action may sit under it | quiz (Skip, Check, the result's Continue; since 3.51.0 Skip and Check stand in the page's flow, not pinned, §12.19), summary, review, a chapter (3.27.0), welcome, forgot, the Mark celebration, the streak moment |
| B, after the content | a short form or a short page | right under the last field or paragraph, full width | sign in, create account, redeem, pack, goals, confirm your email |
| C, in its card | the action belongs to one card | inside that card, at its foot | Home (Start), Progress (Practice), Account (Create account & back up), Share |
| D, dangerous | it deletes or resets | the last section ("Danger zone"), a red row, then a dialog in which the safe choice is the orange one | Delete account, Delete guest data, Reset progress |

- The Quit and Report sheets of a question (3.291.4, the owner, 21 Dec 2026): one heading in Roboto Slab (`IOPET Slab` 500, never on Hindi; until 3.320.0
  at 24 px on these two alone, since then the 20 px heading of every page and sheet, §3 "One heading"): "End the session?" and "Report this
  question", with no line of text under it. Under it the choices stacked, each exactly a question's Continue (48 px, 16 px
  type, 16 px from the screen's sides), 12 px apart: Quit, then Keep going in Continue's own grey (`.qr-go.plain`); the
  three reasons to report. Quit and the reasons are drawn with an option's line (`--bw-opt` in `--edge`), plain, with no
  motion; a reason tapped turns Continue's dark (`--neutral`), only its colour, and 240 ms later the report is sent.
- The You tab is two pages on one screen (3.299.0, the owner, 22 Dec 2026). **Behind**, the cover photo, the way to the
  profile's own settings; **in front**, the sheet (`.pf-paper`, `--bg`): the picture, the name, the IOPET ID and the bio (if there
  are any), "Edit profile" as a text (`.link`), Achievements, Course, My goal.
  - The cover is 152 px high at rest; its lower line runs through the middle of the picture, a hexagon 180 px wide and 156 high (`--dp`, `--dh`, `.pf-dp`; 3.319.0,
    the next lines) with 4 px of the page round it. No level ring. At rest the cover is a little dim (80 %), so the sheet leads; it is sharp (until 3.326.0 it was 2 px soft: a photo at rest is never blurred).
  - **The DP is Settings' hexagon** (3.319.0, the owner, 30 Dec 2026: "the DP must be hexagonal too, so that it stays consistent"). The picture of a student, and the
    letter while there is none, has one shape in every place and every course, that of Settings' own mark (§12.13): a true hexagon, flat side up, sharp corners, no
    line. It was a round. One token cuts it, `--hex`: a square box as wide as the hexagon, the hexagon 13/15 of it high; so 13 px of height go with 15 of width, and
    its level sides lie on whole pixels wherever it stands still.
    - Its sizes, wide × high: You 180 × 156; Edit profile 106 × 92 (as high as the round was); the editor at most 270 × 234, 150 × 130 at the least; the font
      wheel 84 × 73; a shadow colour 69 × 60 (58 × 50 under 350 px). The round on You was 170: a hexagon that high would be 196 wide, one that wide 147 high; 180 has
      the round's weight.
    - A line round a DP is a hexagon too, as far from it on every side: 2 px round the font in the middle of the wheel and the colour chosen, 1 px where the DP
      will stand on the cover's page, 2 px inside it for a keyboard's focus.
    - Only the hexagon is tapped: beside it, at its cut corners, a tap opens the cover.
    - The photo is cut as a square. The hexagon stands inside the round it was cut for, so an older photo shows 7 % less at its top and its foot;
      "Move and zoom" sets it again. The marks on it (the pencil, the patches on the cover) stay round, as the patch behind Settings' hexagon is.
    - A browser that cannot cut a shape (before 2017) shows the whole square.
  - A tap on the cover opens it 42 % of the way: it becomes bright, the sheet blurs more toward its foot, cleanly (3.330.0, the owner, 1 Jan 2027, on a screenshot: "this blur is not right"; his pick of two):
    each thing on it has one blur of its own, by how low it stands (`grow()`: the name 3 px, the rows up to 12), and the picture 2.5 px, as the name beside it, so the face is still known. Nothing sharp lies under a blurred letter.
    Until then a sharp picture of the rows lay under the blurred ones, so letters stood in a haze of themselves. A second tap opens all of it: since 3.302.0 (the owner) nothing of the sheet is left on it, not even the
    picture's top, and a round Back stands top left (`.pf-bk`). There no tap and no pull brings the sheet: only a Back does.
    Its arrow is as large as every other Back, 30 px drawn, 16.75 wide (3.307.3, the owner; it was 12.3), in the same 44 px round, with no line round it, as `.pf-me` has none.
  - 3.312.0 (the owner, 24 Dec 2026: "translucent, as the ? and the replay button") The three patches on the cover (`.prof-gear`, `.pf-me`,
    `.pf-bk`) are glass: `--cv-gl` over the photo blurred 14 px (`saturate(180%)`), no line and no shadow. The colour in it is as thin as lets the
    words read at 4.5 : 1 on any photo: the ?'s own fill lies on a plain sheet and is thinner; on a white sky white words would be lost in it. Without `backdrop-filter`: `--surface`.
  - 3.312.0 (the owner: "one tap does nothing, it takes two") One tap on any of the three is enough, as on every Back and X (§12.18).
  - 3.302.0 (the owner) The blur never creeps up from nothing: it is at a quarter within 75 ms of the sheet's first move, then follows it.
  - **Nothing is drawn while the sheet moves** (3.326.0, the owner, 31 Dec 2026, on a recording: "this going up and down must be smoother"). The blur was made anew in every picture the
    phone showed, from five large layers; on the recording nothing moved for some 150 ms after the tap, and then the sheet jumped 258 px in one picture. Now it lies ready:
    - The rows and the picture stand there blurred by 2.5, 6 and 12 px, each drawn once while the page lies still (`fill()`, one after the other, never under a finger), and kept drawn
      at an opacity nobody sees (`.pf.ls .z`). Two neighbours mixed by their opacity look like the blur between them (`part()`).
    - So only places and opacities move, and after a tap, or once the thumb lets go, the phone's compositor plays the whole way by itself (`way()`, `to()`): the app's work cannot hold it up.
    - What a tap would set off is reckoned while the finger is still down (`plan()`), and the sheet sets out in the tap itself. Taken by the thumb, or tapped again on the way, it goes on from where it is seen, as fast as it is.
    - The way is as it was: the same springs, the same blur at the same place, no bounce. Two small things are not: the cover no longer grows by 6 % on its way (it only slides), and the three
      marks blur in whole pixels.
    - The sheet, the cover and the pictures come to rest on whole points of the screen (`dpx()`), a scrolled sheet too, so that photo and letters are as sharp as they can be.
  - Pulled by the thumb, the sheet follows it 1:1 and blurs all alike; let go, it opens or
    shuts by a spring with no bounce, from the thumb's own speed. A tap on the sheet, a pull up or the phone's Back shuts it.
    A tall sheet scrolls first; scrolled back it stops at its top. With motion reduced it goes to its place at once.
  - 3.302.0 (the owner, 22 Dec 2026) The sheet is solid: never see-through, never dimmed. Only what lies on it blurs (`.pf-in`, and the
    picture inside its hexagon, `.pf-face`); its straight edge and the half hexagon over it (`.pf-shape`) stay sharp all the way.
    That one shape throws one shadow on the cover, the same along the line and round the picture, in both themes
    (`--shade-near`, `--shade-far`).
  - 3.305.0 (the owner, 24 Dec 2026) On every sheet that rises from the bottom the heading is the loudest: its options (`.sh-b`) and its plain
    button (Cancel, Close) speak in `--ink2`, at the 88 % of §0 row 3. The one main button (Save, Continue) keeps its fill.
  - 3.305.0 (the owner, 24 Dec 2026) No crowd: the profile (picture, name, IOPET ID, bio, Edit profile) stands above; Achievements and the panel of Course
    and My goal stand low, over the bar, in the thumb's reach. The free room is between the two, 24 px at the least; with no room the sheet scrolls.
  - 3.305.0 (the owner) The sheet goes on far below its rows: however hard it is pulled up, the cover never shows under it.
  - 3.302.0 (the owner) The DP name: a short name (at most 14 letters) on the picture's foot, which goes to pure black over its lowest
    part with no edge to see. White, handwritten (`'IOPET Hand'`, Kaushan Script, used here only), in a curve, as a smile (since 3.303.0 the look it starts with);
    a Hindi name straight, in the app's own Hindi face (a curve breaks its head line). A long one is written smaller, never cut.
    Set in Edit profile; empty, it is the first word of the name; a guest with no name has none. Private, kept with the name.
  - 3.303.0 (the owner, 23 Dec 2026) THE DP EDITOR (`dp-edit`). A new picture or the pencil opens it at its first step, the DP name's row at its
    second: Move and zoom, DP name (Curved or Straight), Font, Text, DP shadow, then "Use it". Nothing is kept before that; Back goes one step
    back, from the first step out. An empty name shows "Use it without a name": the picture then has no name and no dark foot.
    - One DP, in one place and one size on every step (234 px high, 130 at the least, from the step that needs the most room): only what is under it
      changes, fading and sliding 28 px (fading only with motion reduced). It travels from the profile's picture to its place and back
      (`--t-away`). A keyboard does not move it. Move and zoom is as before (row 35, the dimmed square, the grid, the pinch, "Choose another photo").
    - 3.304.0 (the owner, 24 Dec 2026) On every step alike a finger moved left or right goes to the next or the last step: the DP stands still, the
      settings follow the finger with the neighbour's beside them, and go on past a quarter of the page or with a flick. A slider, the font wheel,
      the photo on Move and zoom and the name on Text keep their own sideways move. At the first and last step it only gives a little: a swipe
      never saves ("Use it" does) and never leaves. With motion reduced the step changes when the finger lets go.
    - 3.304.0 (the owner) The name can be touched and moved on every step, at any time (Text says so); let go, Size, Bold and Curved or Straight come and the rest blurs.
      On Move and zoom a finger on the name moves the name, elsewhere the photo; two fingers always zoom the photo.
    - 3.307.0 (the owner, 24 Dec 2026) A tap on a part of the DP brings that part's settings at once, from any step, in one move (28 px and a fade, as Continue)
      with none of the steps between seen: the name its Text, the dark foot its DP shadow, the photo its Move and zoom. A tap on the part whose settings
      are there already does nothing; on Text a tap on the name brings Size, Bold and Curved or Straight (on every step a drag or a hold does). Back then
      returns to where the student was. A swipe, a drag or two fingers are no tap; with Size and Bold open a tap only shuts them. Opened from the
      DP name's row, Move and zoom is there too, with the photo where it was cut; not moved, the photo kept is the same.
    - Font: small DPs on the top of a ring of 250 px, 24° apart, turned by the thumb; it runs on and stops with one in the middle.
    - Text: the name is dragged by touch, never onto the face (below 114 of the DP's 180 units) or outside the hexagon; let go, Size and Bold come under the DP
      and the rest blurs. Two sliders: Text (its strength) and Text shadow.
    - 3.319.0 A name whose size was not chosen is as large as its hand allows; a long one is only as large as still stands in the dark foot, not pushed up onto the face.
    - DP shadow: Black, White (dark letters), Charcoal and Space grey, each shown on a small DP; Height, Edge blur, Darkness.
    - The name's fonts, only here: Kaushan Script, Dancing Script, Pacifico, Satisfy, Courgette, Caveat, Grand Hotel, Outfit and the app's own;
      in Hindi Tiro, Kalam, Baloo 2 and Yatra One. `dpf-*.woff2` (436 KB in all) are fetched only when one is shown, then kept for no internet.
    - The look (`u.dps`) is private, kept and backed up with the name.
    - 3.320.0 (the owner: every small glitch) From step to step the heading and the button's words go over, the old ones out over the new ones (`.wd`); as the
      editor opens, its first words are simply there. Curved to Straight and back, and the shadow's colour, go over in `--t-state`. The pencil on Edit profile's picture stays over it:
      it goes out as the picture sets out and comes in as it lands (`dpFly()`; it went behind it, and stood there again, in one picture).
  - 3.302.0 (the owner) A cover is moved and zoomed as the profile picture is (the same page): the window is the phone's shape, the
    clear band is what shows over the sheet at rest, the thin hexagon is where the picture stands. "Move and zoom" opens it again.
  - One place, two marks (top right, on `--surface` so they read on any photo): the gear (Settings), and on the open cover "Edit
    profile" with a small gear, written out so the two are never mistaken. They fade and blur into each other. Each page opens out of
    its mark and closes into it (3.306.0, 3.306.1, §7).
  - Edit profile holds the profile and its account: Name, DP name, IOPET ID, Bio, Cover photo, then Account & backup, 24 px apart.
  - The cover is private and kept on this phone only (IndexedDB `iopet.photo`, `cover:` and the profile's id: the photo itself, the copy that
    is moved, its true cut), never sent; it goes with Remove cover, a sign-out that clears the phone, and the profile. A guest's comes along into the account.
  - **A photo stays as sharp as it was** (3.326.0, the owner, 31 Dec 2026: "the quality of both must be exactly as perfect as the original photo's, whatever happens"). The profile picture and the cover, in every course.
    A photo was made small two or three times over (1600 px to be moved, then 1440 px high for the cover, 256 px for the picture) and drawn larger again: a third of its fine detail was left on
    the open cover, a sixth on the picture. The rules, for every photo of a student the app shows, now and later:
    - **Cut once, out of the photo itself, point for point.** The true cut has exactly the points of this phone's screen where it is seen (`coverPx()`, `dpPx()`): one point of the cut lies on one point of the
      screen, so nothing is drawn larger or smaller again. A JPEG of quality 1, its colours in full, in the wide colours of a screen that shows them.
    - **The photo itself is kept**, to the last point (`big`), so moved and zoomed again, or on a screen of another size, it is cut out of it anew, never out of a cut. Whatever else its file tells is
      left out (`jpgBare()`: the place, the time, the phone, a second picture or film inside it); only which way up it is and its colours' profile stay.
    - **Nothing waits for it.** What the finger moves is a copy (2560 px at most, it was 1600). At "Use this picture" the copy goes to its place just as it was moved, nothing is cut in the tap; when all is still the
      true cut comes over it in `--t-state` (`fineRun()`; with motion reduced at once). It is made in short steps, only on You and Edit profile, never under a finger or a motion, once for each photo and screen.
    - **Whatever happens**: the app shut in between, it is made on the next opening; no room for the photo itself on the phone, the cut is made all the same and kept without it; no room at all, "Picture not saved.";
      a photo taken away or changed meanwhile, its cut is dropped; a phone that broke down over it twice shows the copy (`iopet.fine`) and is asked again with another photo. A photo from before 3.326.0 is cut out of what was kept of it.
    - **At rest it is never blurred** and lies on whole points of the screen (`PF.sit()`).
    - The backup holds the profile picture 512 px wide (it was 256), the same field as before, at most 60,000 letters, private; another phone shows that one. The cover is not in the backup.
- The You tab as it was in 3.294.0 (the owner, 21 Dec 2026; its layout replaced in 3.299.0): the picture (or the first letter) in the ring, the name, the bio
  under it (`.prof-bio`, `--ink2`, `--fs-sm`; "Add bio" while there is none), then Achievements, Course and My goal.
  No e-mail and no level lines on it. Every other setting is behind one gear, top right (`.prof-gear`, an `icon-btn`, no circle since 3.296.0):
  the Settings page holds (Account & backup until 3.299.0) Notifications, Practice, Feedback, Appearance, More (Redeem a code,
  Admin, Help & Support), Data and Sign out. The picture is cut square on the phone (3.326.0: "A photo stays as sharp as it was", above); picture and
  bio are private (their owner only: this phone and the owner's own backup document) until a public profile has
  parental consent, moderation and its own rules.
- Edit profile and the IOPET ID (3.295.0, the owner, 21 Dec 2026): under the bio "Edit profile" (`.prof-edit`, a text since 3.299.0) opens Edit profile: the picture with "Change picture", then Name, IOPET ID (`li('at')`) and Bio as menu
  rows. A chosen picture is not kept at once: it opens "Move and zoom" (`.crop-box`), a square window with the DP clear in it
  (`--scrim` outside; a circle until 3.319.0, now the hexagon); one finger moves it, two pinch around their middle, the zoom slider (track
  `--mark-off`, knob `--knob` as a toggle's) and the wheel zoom up to 5×; it always fills the square (held, never
  sprung back). A 3×3 grid (`--knob` at .7) shows while it moves. "Use this picture" keeps the square as it was
  moved. 3.295.1 (the owner): no hint line; "Use this picture" is a question's Continue in place and look (`.sm-dock`,
  `btn-neutral`: dark on the light page, light grey on the dark one, the same words, lip and shadow); the back arrow cancels.
  The picture and its slider stand two thirds of the way down from the title to it, near the thumb, 16 px apart as before.
  The slider zooms around the middle the student chose: zoomed out, the window stays inside the picture; zoomed in again,
  it comes back to that middle. Only moving (a finger, a pinch, the wheel) chooses a new middle (FINAL, §0 row 35). The IOPET ID under the name (`.prof-handle`, `--ink2`, `--fs-sm`): 3 to 20 of a–z, 0–9, `.` and `_`, at
  least one letter, a dot or underscore only between letters or figures, no name that passes for IOPET's own; unique;
  changed once every 14 days; set only on Save (one request). The Firestore rules (`tools/rules/iopet-id.rules`,
  tested by `tools/rules/test.js`) are the lock. Private like the picture and bio until the public profile.
- **Every sheet as the Quit sheet** (3.321.0, the owner, 30 Dec 2026: "End the session? is perfect in everything; all the panels follow it").
  One builder, `mBtns` (`.m-actions.qs`): the main button in Continue's grey (`btn-neutral`) at the foot, exactly where Continue stands (16 px from
  the sides, 20 px from the foot: until 3.320.0 every sheet's stood 8 px higher; 48 px, its words in `--fs-in`), the other choice above it as a line, 12 px between. Never side by side, never orange, never a text link.
  The heading and the words stand at the left, with no picture over a question. Where a button deletes, resets, withdraws or leaves, it is the
  line above (its word `--red` where something is lost) and the safe choice (Cancel, Stay) is the grey one at the foot, as Keep going is.
  Sign out and Create account are main buttons. A sheet with fields and one button stays as in 3.295.10 (no Cancel).
- **The words on a sheet are quiet** (3.321.0, the owner, 30 Dec 2026; said for the ID sheet in 3.295.3): every text under the heading (`.m-text`, a list, a
  progress line) in `--fld-note`: Cancel's line, 10 % stronger. The owner's choice, told it reads about 1.9 : 1 at night and 1.5 : 1 by day. The heading,
  what is typed, an error (red) and the buttons are not touched.
- **The main button of a sheet and of an end page works as Check does** (3.321.0, the owner): still under the finger; as it lifts its face turns grey
  and only the edge is left (`.sink`), the edge closes (90 ms), 100 ms after the tap its work starts, and what is left of it goes in 80 ms (`.gone`) as the
  sheet or the page goes. It never comes up again on a sheet that closes. Motion reduced: at once. Its places are named in `asCheck` alone.
- **A paper's end page ends as a set's** (3.321.0, the owner): Review every answer where every Continue stands, Share the marks just above it, both
  in `.sm-dock.end-two`; Done is a quiet link over them, in the middle. Its boxes hold one word each (right, wrong, skipped, time).
- Sheets' buttons (3.295.2, the owner, 21 Dec 2026): every sheet's plain button (`.m-actions .btn-sec`) is drawn as the
  Quit sheet's, an option's line (`--bw-opt` in `--edge`). The IOPET ID, Name and Bio sheets are laid out as the Quit sheet
  (`.m-actions.qs`): Cancel above, Save (`btn-neutral`, Continue's colours) under it, each as long as a question's Continue.
  A named field (`.fld`): its name in its own line, top left (`.fld-lbl`, `--fs-xs`, `--ink2`), and its error in the line
  under it, in the middle (`.fld .m-err`), each on the sheet's ground so the line stops around it; the errors are short
  enough for one line at 320 px. When the database refuses an ID, the app reads its own `handleOf/` once: refused too means
  the database has no IOPET ID rules yet ("IOPET IDs are not open yet."), otherwise "Not saved. Try another ID."
  3.295.3 (the owner): the ID sheet's heading is "IP ID" (the field's line says IOPET ID); the field's line is Cancel's
  (`--bw-opt` in `--edge`); the note under it in `--fld-note`, `--edge` a tenth of the way to `--ink` (#D0D0D0 by day,
  #404040 at night: about 1.5 : 1, the owner told first).
- The screen that could not be shown (3.295.4, the owner): its "Go to start" stands where and as a question's Continue
  (`.sm-dock`, `btn-neutral`); the page is a column (`.err-page`) so the dock sits at the bottom.
- Short pages of tiles stand low, in the thumb's reach (3.295.5, the owner): Edit profile, Account & backup and Notifications
  are columns (`.page.low`) with free room (`.lo-sp`) around their content (`.lo-in`): Edit profile title / 1 / picture / 1 /
  box and note / 1, the others title / 2 / content / 1. A page taller than the screen is as before (the room is 0).
  Edit profile's note: 24 px under the box, in `--fld-note`. Edit picture (`.pe-ed`): a 36 px round on the picture's lower
  right (since 3.319.0 its middle on the hexagon's slanted side), in Continue's colours (`--neutral`, `--on-neutral`) with a ring of the page, 48 px to touch; it opens the crop page on
  the picture the profile picture was cut from, where it was cut. That picture is kept on this phone only (IndexedDB
  `iopet.photo`, under the profile's id, never sent), and goes with Remove photo and with the profile.
- 3.295.8 (the owner, 22 Dec 2026):
  - Unlock (Redeem a code, and a pack's page) stands where and as a question's Continue (`codeDock()`: `.sm-dock`,
    `btn-neutral`), one builder for both pages.
  - Every sheet's field has Cancel's line (`--bw-opt` in `--edge`), as the IOPET ID sheet's. The Change password sheet's note
    is quiet (`.m-note`, `--fld-note`), and its buttons are laid out as the Quit sheet's (`.m-actions.qs`: Cancel above,
    Update in Continue's colours).
  - The password eye (`eyeSvg()`, sign-in and sheets): while the password is hidden, the eye has a cut across it (a mask
    leaves a gap round the cut); a tap shows the password and the cut goes.
  - A row (`.menu-item`) or the Achievements strip greys (`--surface-2`) under the finger every time. The tap works
    at once (3.298.0, §7; it waited 110 ms): the grey is seen on the page that fades out, and stays while the sheet it opened is up.
- 3.295.9 (the owner, 22 Dec 2026) every sheet with fields and Cancel/Save (`.m-form`: Edit name, IP ID, Bio, Change password,
  Exam target, Send feedback) is one height, 500 px (92% of a short screen at most): room for three fields, and no sheet holds
  more. Its fields stand under the heading; Cancel/Save stand at its foot (`.m-actions.qs`, Save in Continue's colours), at
  least 32 px below them. A sheet's text box has its fields' line; the Bio note is quiet as the others.
- 3.295.10 (the owner, 22 Dec 2026) a sheet with fields has no Cancel: it is closed by pulling it down or tapping the veil.
  Its one button (Save, Update, Send) stands at its foot; the sheet is 440 px (60 px less), so its fields' room is the same.
  The Quit sheet keeps its own way out.
- Every sheet (`.modal`) rises solid (only `m-up`); behind it the page steps back blurred under `--veil`
  (blur 5.2 px, saturate .5), as behind a question's result sheet, and only that veil fades in (3.291.4).
  3.293.0 (the owner, as iOS does): the veil is never faded; its blur grows from 0 to 5.2 px with the rising sheet (`m-veil`, on
  `--t-sheet` / `--ease-sheet`), its dulling and tint with it, and a drag or a close takes the blur's strength down, not its opacity.
  It rises on the sheet spring scaled to end exactly at rest, so it slows to its stop with no last jump (3.291.5). Pulled
  down by its grab strip, the veil thins as far as the sheet goes (half way down, half the veil); closed (let go, Cancel,
  Keep going, the strip, the page behind, a reason sent), the sheet goes down in 240 ms and the veil fades with it, then
  it is gone. With Reduce animations or the phone's reduce-motion it closes at once (3.291.5).
  3.320.0 (the owner, 25 Dec 2026: "it glitches when I come back to the page"): a sheet goes down so on every way out: the
  phone's Back, a save, and on the way to another page too. The veil thins on the sheet's own curve; a sheet closed while it
  still rises goes down from where it stands; the keyboard goes with it. The row that opened it is let go as the sheet
  sets out, so its grey is gone when the page is clear.
- What is wrong is said softly (3.320.0): the words of an error line go over from the old to the new, the same words twice change nothing (`over()`, `modalErr()`,
  `auShowMsg()`). A sheet that has to grow for its line (Delete account and Reset progress, which ask for the password) lifts what stands over it in `--t-state`; the line
  comes into the room that makes, and the buttons do not move (all of it jumped). On a code's page (Redeem a code, a pack) the card grows downward the same way (`codeErr()`).
- A row of choices (Questions per session, Theme): the chosen one changes where it stands, its colour in `--t-state` (`segPick()`, 3.320.0; the page was drawn anew and it jumped).
- Pairs: the way back on the left, the way forward on the right (Skip | Check); on a sheet the main one under the other (3.321.0),
  as the phone's own dialogs do. Orange marks the choice the app recommends: forward in a flow, back in a warning. In a
  dock the minor action takes about a third; in a dialog both halves are equal (two real choices).
- Stacks: the primary on top, a second button 8 px under it, text actions last and centred.
- Measured before 3.24.0: the moments put Continue in the middle of the screen (225 and 195 px over the edge) while the
  welcome page docked it; Review docked "Done" 8 px over the edge, the quiz 16. Now every A sits 16 px over the edge.

### 12.3 The thumb

The bottom third is where the thumb rests, so every docked action (A) and the tab bar are there. Actions in a card (C)
sit in the first screenful of their tab, reached without a scroll. Nothing to press is closer than 16 px to the bottom
edge (the gesture bar). Every target is at least 44 px. A form's button (B) follows its last field, so the keyboard
never covers it.

### 12.4 Component geometry (measured, all pages)

| Component | Height | Corners | Line | Inside | Note |
|---|---|---|---|---|---|
| Button, every kind | 48 (3.40.1) | round ends | none, or 2 px `--edge` for a second button | 8 24 | the small button inside a card: 44 |
| Field | 56 | 16 | 2 px `--edge` | 0 16 | |
| Option of a question | 72 and up | 18 | 2 px `--edge` | 12 8 (grid) / 12 16 | |
| Row (menu, switch, FAQ) | 64 (FAQ 48 and up) | the group's 24 | a rule as thick as the border (2 px, 3.322.0) | 12 16 | the rows of a section sit in ONE box (3.24.0) |
| Card | its content | 24 | 2 px `--edge` (3.322.0) | 20 | |
| Topic row | 136 | 24 | 1 px, a 2 px foot | 24 | |
| Page header | 44 | | | | the Back (←) at 12,12, the X's place (3.37.0) |

Corners grow with the box: 16 for what you press, 18 for options and alerts, 24 for cards and groups.

### 12.5 Space (adds to §1b)

| Between | Space |
|---|---|
| a page's header and its first block (a subtitle line under the title stays with the title) | 16 |
| a section label and what it names | 8 |
| above a section label | 24 (16 right under the header) |
| cards that stand alone | 12 |
| the sections of a tab (Home, Progress, You) and of a chapter | 24 |
| rows of one section | none: one box, hairlines |

### 12.6 Text actions

One look: `--ink2`, 15 px, semibold, 44 px to touch, no underline. Inside a sentence it takes the sentence's size, bold.
Orange only where it moves you between accounts (Create account, Sign in, I already have an account) and for "Terms of
Service" in the consent sentence: the owner's rules for the sign-in page (directive 9.6, 10), carried to every page. Before 3.24.0 Cancel, Close, Copy, Done, Sign out and Practice more were
orange too, and links came in 14 and 15 px.

Under a finger every one of them fades into the ground and comes straight back, at a keypad key's speed (3.327.0, FINAL, §0 row 59, the owner, 31 Dec 2026: "on every such text of the app, Cancel,
Quit, Edit profile, and smooth"): Cancel, Done, Edit profile, Change picture, Choose another photo, Practice more, Copy, "I have an account", "Use email instead", Forgot password?, Create account, Terms, PRIVACY
(`TEXTS`). A sheet's line button (Quit, Reset, Remove, an option; `WORDS`) fades its words alone: its line and its press stay (§0 rows 31, 56). One builder, every course; a new text to tap
takes a class that is in `TEXTS`. With motion off nothing fades: a text dims to 55 %, as before. Not part of it: buttons on an edge, a page's own line buttons (they press, §0 row 31) and the glass marks on the cover (§0 rows 40, 48).

### 12.7 Not ready

One look for every primary button that cannot go on yet: flat `--surface-3`, a faint `--line-2` line, `--ink-off`
words, no edge. Measured before 3.24.0: the not-ready Sign in, Create account and Send reset link wore the outline of a
second button, the same picture as "Quit" in a dialog, while Check wore the grey block. A second button that cannot be
pressed is dimmed to 50 %.

### 12.8 Levels of importance (one logic, every page)

1. Primary: the page's title (28 px on a tab, 24 px beside the back button), the one orange button.
2. Secondary: card titles (17 px bold; a chapter on Topics 20 px, §12.10), the second button (a line), `--ink` words.
3. Tertiary: `--ink2` words, text actions, section labels (14 px semibold).
4. Decoration: `--ink-deco`, pictures, glows; never needed to understand the page.

### 12.9 The matrix: what the walk found (3.23.1) and what 3.24.0 did

| | Found | Done |
|---|---|---|
| Critical | none | |
| High H1 | the not-ready sign-in buttons looked like a second button | one not-ready look (§12.7) |
| High H2 | the moments' Continue: orange on one, neutral on the other, both in the middle of the screen | both neutral (as §5 says), both docked |
| High H3 | the top-left button at 16,16 (sign-up, forgot), 24,28 (course chooser), 24,16 (summary), 24,24 (all other pages) | 24,24 everywhere |
| High H4 | orange on Cancel, Close, Copy, Done, Sign out, Practice more | one text-link look (§12.6) |
| Medium M1 | the sign-in pages and sheet 16 px from the sides (358 px wide), every other page 24 (342) | 24 |
| Medium M2 | Review's Done 8 px over the edge, every other dock 16 | 16 |
| Medium M3 | header → first block 2 to 20 px; label → rows 8 or 12; 28 above a label; tab and chapter sections 20 | §12.5 |
| Medium M4 | Account, Settings, Notifications and Help drew each row as its own box; You drew a section as one box | one box per section |
| Low L1 | line icons in 7 sizes (14 to 22 px) where the tokens give 16 / 20 / 24 | written down; next |
| Low L2 | tab tops: Home 20 px, Progress 28 px, You 24 px, Topics none | next: one header for the four tabs |
| Low L3 | corners 16 / 18 / 24 | kept: they grow with the box |
| Consistent already | side margins 24 on every page; every button 56 px with 16 px corners; dialog pairs in the phone's order | kept, and now guarded by CI |

### 12.10 Topics: only the syllabus (3.26.0)

The owner's brief (15 Nov 2026): the page shows only the syllabus, with no frames, lines or extra colours, and every
word sits on its own level. Checked against Brilliant's Courses tab (14 pictures and 2 recordings the owner sent).

| Level | On Topics | Size / weight / colour |
|---|---|---|
| Display | the subject's name (मानसिक योग्यता) | 28 / 700 / `--ink` |
| Card title | a chapter's Hindi name | 20 / 700 / `--ink` |
| Subtitle | the subject's one sentence | 17 / 400 / `--ink3`, written to fit two lines from 320 to 412 px |
| Small title | the pack's name | 15 / 700 / `--ink` |
| Label | a chapter's English name (600); the pack's line (400) | 14 / `--ink3` |
| Caps | the exam above the subject (NMMS BIHAR) | 12 / 700 / `--ink3`, capitals |

The step from the subject (28) to a chapter (20) is 1.4x, so the subject leads and each chapter reads as one item of it.
The English name is a label above the Hindi one (bold and grey), not body text.

Cards: one height (120 px), a 72 px picture, no lip, no tint, no shadow; the pack card the same. 3.29.0: the faint
line every panel has (§12.13; the owner's later brief, one panel look on every page). Where a
chapter stands is told by its own bar (on the way) or by one mark in the top right corner: the green tick (passed), a
lock (waits for a free place), a clock (questions to come). The names keep clear of the mark.

Taken from Brilliant: the label above the title, one card height, the mark in the corner, the big step from the
subject to its chapters, the line joining the cards. Not taken: the frame and lip of each card (the owner: no frames),
the course colour behind the header (no extra colours), the pinned subject strip (one subject is open; pinning costs
about 120 px at every scroll, so it comes when the SAT subjects open), the "..." cut of a long sentence (ours is
written to fit).

### 12.11 A chapter: like a course in Brilliant (3.27.0)

From the owner's two recordings of a Brilliant course (14 Nov 2026): a big picture, the name, one sentence, the steps
as points on one line, and the action pinned at the bottom.

- Head, centred, the levels of a chapter on Topics: picture 120 px (88 on a phone under 700 px tall), the English name
  a 14 px grey label, the Hindi name 28 px, one sentence 17 px ("In NMMS, about 7 questions per paper.").
- The three Marks: a 48 px point each on one 2 px line, 32 px apart; no box, no lines between rows, no chips. Each:
  MARK N in small capitals, its name 20 px, then what it asks (questions and minutes; the pass mark) in 14 px grey, then
  one line of where it stands (the bar on the way; Passed in green; the lock and why; for Mark 3 the badge it earns).
  The Mark to do is the orange point with a soft ring; a passed one the green ring with a tick; one that waits grey.
- The one button (Start, Continue or Revise the Mark that is due) is docked (§12.2 A), so it is in reach on every phone;
  before 3.27.0 it sat after the content and on a 390 x 844 phone half of it was below the screen.
- Gone: the framed "In NMMS" box, the framed list, the chips (XP, what passing opens: the next Mark's own line says it).
- Not taken: the card that follows the scroll (a chapter has three Marks; all of them fit on one screen).

### 12.12 Home: one thing to do (3.28.0)

From the owner's Brilliant Home pictures: the counts at the top, the course in the middle with its picture big, and
one card at the bottom holding the next steps and the button. IOPET's page, top to bottom:

- Two counts, each a pill (surface, the panel's faint line since 3.29.0), 44 px tall: the streak (the flame lit once today's set is done) on the
  left, the XP of the last 7 days on the right. A tap opens Progress, where both are explained.
- The nudges that matter (storage blocked, confirm your email, back up a guest's progress) under them, as before.
- Today's chapter, centred, in the free space: its picture (160 px, smaller on shorter phones, see below), the English
  name a 14 px grey label, the Hindi name 28 px. A tap opens the chapter's page.
- One grey line only when something is at stake: "Practise today to keep your 3-day streak."
- The card (surface, 24 px corners, the panel's faint line since 3.29.0): the Mark as on the chapter page (the orange point, MARK 1, Learn, what
  it asks), the bar once started, and the button inside (Start or Continue), in the thumb's reach.
- Done for today: the lit flame, "Today's practice done", when to come back; "Practice more" as a quiet link where the
  button was, so nothing starts by mistake.

Gone: the greeting ("Good morning, Hi, Guest"), the two stat boxes (this week's questions and per cent right are on
Progress), the "Today's practice" tag, the dashed frame of the done card, the gold frames of the reward.

Short phones: the picture is a decoration (§12.8), so it gives way first: 160 px from 780 px tall, then smaller (100 vh
- 620 px, at least 64), hidden under a nudge below 760 px and everywhere below 600 px, where the English name goes too.
The card's button stays clear of the bar (and its 28 px fade) on every phone from 320 x 568 to 412 x 915; CI checks it
on 390 x 844 and 360 x 640.

Not taken: the course carousel (one chapter is today's; the others are on Topics), keys and leagues (IOPET has none).

### 12.13 Icons and panels (3.29.0, the owner's UI/UX Phase 1)

The owner's brief (15 Nov 2026): every icon precise and consistent, with Brilliant's drawings as the reference (no
cheap, cartoon or decorative look); and panels that sit in the page, about 5–6 % apart in brightness, with their grey
lines kept faint, on every page.

**Drawings** (chapters, subjects, the stat and achievement pictures, the pack): drawn in a 64 box, by five rules
(written at `FLAT` in `index.html`):

1. A solid is one flat face over its side: the same shape `IC_D` = 4 units lower, in the darker tone of its colour. A
   part 8 units across or less (a bead, a bubble, a pivot) stands `IC_DS` = 2 off. Before: depths of 1.5 to 5.
2. No shine (the white blobs on the flame, star, target, medal, moon, shield, tick, bulb, globe), no gradient, no soft
   ground under a drawing.
3. Colours: the theme's grey body and one accent: the flame (orange) for the course, the streak and what a chapter
   asks; gold for something earned; green only for right and safe. Gold's side is a clear deeper gold (`#D99E0B`), not
   the olive it was. On light, paper is neutral grey (it was the only warm grey in that look).
4. Marks drawn on a solid (letters, a tick, a bull's-eye, the compass needle, the ring on the calendar) are flat.
5. One drawing, one meaning. The achievements had the flag twice, the star three times and the flame twice; now each
   has its own: flag, pencil, trophy, bolt, target, crown, flame, torch, star, medal, sun, moon. The pack is a drawing
   (papers with a passed mark), not the 📝 emoji.

**Line icons** (`li()`; the bottom bar has solid marks since 3.325.0): 24 grid, 2 units of stroke, round ends and joins, at 24 / 20 / 16 px. Fixed:
Settings showed rays round a ring (it read as the sun, the Light look), now a six-tooth cog; the book read as a tablet,
now a closed book with its pages (since 3.311.0 only the Learning step's: the Course and the Topics tab have the owner's two cards, below); the Progress tab's bars were 2.4, then 2 (solid since 3.325.0, below); the ticket's
dotted line was noise at 16 px. Letters used as icons are line icons now: the stepper's − and +, the week's ▲ ▼, the
serif italic "i" on Topics.

**The menu's icons** (`mi()`, 3.296.0, the owner, 22 Dec 2026: "all one colour, black and white, a grey shade; actual icons,
not emoji-like; no circle behind; the thickness felt, as Continue's"): the rows of You, Edit profile, Settings, Account and
Help, the gear and Sign out. A 64 box, a 4.8 line in `--ink`, the page's colour inside, and no shadow under it
(3.304.1, the owner, 23 Dec 2026: "take the shadow off every icon completely"; it had one in grey). 22 px in a row, the gear and
Edit profile on the open cover, 20 px in Sign out: the size of the icons before them (3.305.2, the owner, 23 Dec 2026: 40 and 32 px
were too big). In a row it stands in the middle of a 40 px place, so the words begin where Achievements' do; no circle behind, no other colour
(Reset and Delete keep their red in the words). They do not press; the row greys. One drawing, one meaning: a key is the
password, a wrench Admin, a padlock cloud security, a page the Terms, an ID card the bio, one turning arrow Reset. Drawn in
`tools/icon-kit/settings`. Every other line icon stays `li()`.
**Settings' own mark** (3.305.0, the owner's drawing, his pick 1 of 3, 23 Dec 2026) is no cog: a true hexagon, solid `--ink`, flat side up,
with a hexagon hole half its size (radius 25 and 12.5 in the 64 box; the hole was 9.4 until 3.305.2, the owner), no line and no shadow; the ground shows through the hole. The same in `.pf-me`. Since 3.319.0 it is the shape of the DP too (the You tab, §12.2).
The round patch behind it on the cover is 36 px (3.305.4, the owner: a little smaller; it was 44), the place to tap still 44.
Under a finger it grows to 1.15 with its patch, and its page opens out of it and closes into it (3.306.0, the owner, §7).
A row's name keeps its longest word whole and its value gives way, so they never lie over each other, from 320 px (3.304.1).

**Sharp edges** (3.311.0, the owner, 24 Dec 2026: "all the edges sharp, not curved, made of line segments, as Settings'"): an icon the owner has drawn
anew is solid and made of straight edges only: no curve, no round corner, no line of its own. So far seven: Settings' hexagon and the six marks below.
The others are changed one by one, each when the owner gives its drawing; until then they stay as they are.
**The Course, which is also Topics** (the owner's drawing on a board; the idea from Brilliant's Topics icon): two cards of one size, fanned as two bank cards in
the hand. A card is a square with its upper left corner cut at the hexagon's 60°, a third of the side down; the back one is the same card turned 30° about
its lower left corner, so its cut stands upright. Between them an even line of the ground (the owner's pick over cards that touch): 1 px in a row, 2 in the bar.
The front one in ink, the back one grey: on a page of panels the quiet grey of the value, the › and the border
(`--pg-line`, §0 row 46: no third contrast), elsewhere the front one's own colour at 40 % (`.li-q`), so it is grey on any ground. The same in the
row Course on You (22 px), on the exam page (22 px, black and grey on its tile; the book there was orange) and in the bar's Topics tab (23 px; 28 until 3.333.0).
**The pencil, Edit** (the owner, from a picture): at 45°, a sharp point of 60°, one cut line, a square end with both its corners cut. In the row Name (22 px),
on the picture's Edit button (18 px) and in the box of a name (20 px).
**The flag, report a question** (3.314.0, the owner: "sharp corners for the flag too"): the flag it was, now an outline of 2 px, 12 × 16 px in its 22 px box,
every corner sharp, the cloth's notch cut at 60°. One shape, so nothing lies over itself in a see-through colour. On every result sheet and in Admin's row
Reported questions; the small solid flag at the end of a Mark's bar has its pole cut square. The achievement "flag" is a coloured picture.
**Home** (3.316.0, the owner's drawing on a board: "a pentagon, and a part in the shape of a home's door cut out of it"): a true pentagon, five equal sides and
angles, solid; the ground shows through the door. The door is a third of the foot, so the foot is three equal parts, wall, door, wall, and half a side tall.
Only in the bar's Home tab: a side is 14.67 px (24 × 23 px in all, as large to the eye as Topics' cards; the door a hair narrower than a third, so that its edges are sharp), it stands on the cards' line and in the middle of its pill.
**Progress** (3.325.0, the owner's drawing): three solid bars on one line, drawn 7, 8 and 7 wide, 3 apart; the middle one 24 tall, the outer two 16. In the bar 23 × 20 px and,
at 34 px, on the Progress page that is still empty.
**You** (3.325.0, the owner's drawing: "straight lines on both sides, the head cut as Iron Man's, plain on top"; "the cut in the body must go along the chin"): a head
of eight corners and a body with cut shoulders, drawn 26 × 28; in the bar 21 × 23 px. Below, the body is cut on both sides at 45°, as the jaw, down to a foot of 6, and its sides stand upright for 2, as drawn (3.329.0, the owner's two lines on a picture; 3.335.0, his pick of five cuts). The body's neck runs along the jaw and the chin, 2 px from them everywhere (1.7 in the bar since 3.333.0), as between
Topics' cards. Only in the bar's You tab. Both stand on the cards' line and in the middle of their pills.
All six are worked out in `tools/icon-kit/settings/marks.js` (check.js compares the app with it); the straight edges lie on whole pixels at 2x and 3x (the bar's four at 3x). The achievement
"pencil" is a coloured picture, not this icon. Learning keeps the book: one drawing, one meaning.
**The bottom bar** (3.333.0, the owner, on his screenshot and recording of Brilliant's: "its size, its structure, its places, and how it reacts and moves, 100 %"), measured at 3 px to a dp, every course, every width:
- The bar is 83 px tall: 12 px, the pill 56 × 32 px, 4 px, the word (16 px on a line of 22), 13 px and the phone's own foot. Four equal places, 8 px apart; a finger is answered everywhere on the bar, in between too.
- A tap: the word's weight changes at once. Then, in one pace of 150 ms (`--t-tab`), the pill opens from its middle to both sides, its ends round all the way, from nothing to full strength; the old one shuts into its middle the same way; the two marks and words change colour. Nothing else moves. The pill is two halves that slide out from under two windows, so only `transform` and `opacity` move it; the grey of a mark and a word is the ink at `--nav-off` of its strength (`--ink3` to the number on the bar's ground), so its colour too runs on the compositor and keeps pace with the pill while the page is being built.
- Under the finger the mark is a tenth fainter, no pill yet; it is itself again 300 ms after the finger lifts.
- A tab tapped while the page before it still changes is not lost: the bar answers at once and, since 3.341.0, so does its page, from what is seen just then (§7, "The tabs in motion"). Only while a page opens out of its hexagon, or the app itself opens, does it follow as soon as that is over. Of several the last one counts.
- Its colours are IOPET's. With motion reduced it changes at once.

**Consistency is for the eye** (3.314.0, the owner, 24 Dec 2026: "consistency does not mean that everything has the same boldness, size or darkness; the user must
feel them the same"). Two marks are alike when they look alike, not when their numbers are. A mark made smaller is drawn again, not only scaled: its line
stays as heavy to the eye. The same grey on another ground is another grey: what counts is its contrast there. A mark stands where the eye sees its middle:
letters by their capitals, a round thing by its ring, a flag by its box. Measured in the picture of a real phone, not only in the numbers.

**Status marks are solid, things to tap are lines.** Passed: a green disc with a dark tick, the same mark as a right
answer in a set and on Progress (the toothed seal was the one decorated mark). Locked: one solid lock, the same on a
chapter and on a pack. The streak's flame has one rule on Home and on Progress: lit once today's practice is done,
grey until then (Progress showed it lit at 0 days).

**Panels** (3.30.0, the owner: "follow Brilliant's rule, no compromise"): the panel is the page's own colour, and its
border alone shows it. Measured on the owner's phone (3 px to a CSS px) from the owner's Brilliant pictures (Home, You, Premium, in
both looks) and matched to the pixel:

| | Page | Panel | Border | Border width | Inside fill (a button in a panel) |
|---|---|---|---|---|---|
| Light | `#FFFFFF` | `#FFFFFF` | `#E5E5E5` | 7 px at 3x = 2.33 CSS px | `#F2F2F2` |
| Dark (Brilliant's; ours too since 3.324.0, but the border `#363636`, §2) | `#141414` | `#141414` | `#2C2C2C` | the same | `#202020` |

3.322.0: a panel's border is 2 px (`--bw-edge`) without the inner 0.34 px, as every border (§2 "One border"). Until 3.320.0:
A browser draws a border only in whole CSS px (2.34 px comes out as 2), so a panel's border is `--bw-edge` (2 px) and
`--edge-in`, the same colour 0.34 px inside it, makes the 7th pixel: measured 7 px at 3x in both looks, the same as
Brilliant. Every panel, notice and chip carries both (27 rules); the rules of a list stay 1 px (`--line`, the same
colour), as Brilliant's dividers are. Things to press keep their stronger lines (`--line-2`, `--outline`).

Before (3.29.0–3.29.1) a panel was a lighter tone on a grey page (5 L* apart) with a faint edge; 3.30.0 drops the tone
for Brilliant's border. Every page was walked in both looks and checked by script for a rounded box the page's colour
with no border (it would vanish): one was found and fixed, the chapter on the way on Topics, which had its border taken
off in 3.26.0 and was only told by its tone.

Not taken: Brilliant's bottom lip on the course cards it lists (a thicker border at the foot): 3.26.0 took the lip off
IOPET's chapter cards on the owner's word; it waits for the owner's call.


**Style B (the owner, 10 Dec 2026)**: new chapter drawings are made in style B, written at `tools/icon-kit/README.md`:
a 960 box, an orange body with one blue accent, the side to the left in two tones, light from the top right (a rim on the
top and right edges, one diagonal band), cuts as real gaps, every shape from a number and checked (`circcheck.py`). The
first four (Maths: fractions, squares and roots, mensuration, rational numbers) are in `tools/icon-kit/svg/`; they are not
in the app, as the Maths chapters are not. The drawings in the app (MAT, Science, subjects) are still in the five rules
above; when style B goes into the app, they are redrawn in it together, so every course stays alike.

### 12.14 Brilliant's cards, and fewer words (3.31.0)

The owner's word: the lip on the cards (yes), Brilliant's tactics without compromise, and as few words as possible:
no text that says again what a picture, a number, a bar, a colour or a place already says. Words cost a student's
attention, so every word left has a job.

**The course card** (measured on the owner's Brilliant pictures at 3x):

| | Brilliant | IOPET |
|---|---|---|
| Card | 2 px border, a 6 px lip at its foot, 112 px tall | `.path .ch-panel`, the pack card: the same (`--lip`) |
| Press | the card sinks onto its lip | `translateY(4px)`, lip 2 px, the space kept (no jump below) |
| Gap and path | 16 px apart, a 3 px line between | the same (`--line`) |
| Finished | the course colour's tint, its border and lip, a tick in a disc in the corner | the flame: `--done-bg`, `--done-line`, the tick dark on the flame |
| Subject tile | 2 px border; the chosen one in the course colour with its tint | the same, in the flame |

3.26.0 had no tint on a finished chapter; the owner's newer word (Brilliant's tactics) brings it back, in the flame only.

**The chapter page** is Brilliant's course path: each Mark is its point and its name. The point says the number, a tick
(passed) or a lock; the bar under the Mark on the way says how far to its pass; the ring says which Mark is due; what is
behind or ahead is grey. Gone: "MARK 1" (the point says it), the questions and minutes, "Pass at 60 %" (the flag ends the
bar), "Passed, x of y right", the lock's sentence (a tap still says why), "Questions coming soon" (a clock in the point),
"Earns the Mastery badge". The docked button is one word: Start, Continue, or Practice for a passed Mark that is due
again ("Revise" alone read as Mark 2, which is called Revise).

**Words cut elsewhere**:

| Page | Before | After |
|---|---|---|
| Home card | MARK 1, Learn, "12 questions, about 9 min" | the point (1) and Learn |
| Home line | "Practise today to keep your 3-day streak." | "Practise today to keep your streak" (the count is in the pill) |
| Home, done | "Today's practice done" + "Come back tomorrow for a 2-day streak." | "Done for today" |
| Nudges | "Your progress is only on this phone. Create a free account to back it up. Tap here." | "Back up your progress" + a chevron |
| Topics | "Mental Ability: reasoning with letters, numbers and figures." | "Mental Ability" |
| Chapter | "In NMMS, about 7 questions per paper." | "About 7 questions per paper" |
| Progress | "Your weakest chapter", Mark 1, "13 of 16 right to pass", "Practice for 9 min" | "Weakest", the bar with its flag, "Practice". 3.44.0 (the owner's bug, "20/16"): the weakest is a chapter on the go furthest from its pass, else, all passed, the least mastered (its % mastered, no bar); "Up next" only when nothing was started; a bar never shows more than the pass |
| Progress stats | Total XP + Level 4, Day streak + Best 7, 82/175 right, Best run 12 | XP, Streak, Accuracy, Questions |
| Progress | "This week, for your parents" + "Days practised, questions, marks: one WhatsApp message." | "For your parents" + Share |
| Progress | "last 7 days" by the chart (the days are under it); the sentence under the week table | gone; an arrow by this week's count |
| You | "Saved on this phone only" (the backup row says it); "about 2 sets" | gone |
| Achievements | "10 of 12 unlocked" | 10/12 |
| Set done | "5/12 right", "time", "XP earned"; "Mark 1: 5 of 16 to pass"; "1 day streak"; "12 questions, about 2 min" | 5/12, the clock, XP; the flag and 5/16; the flame and 1; gone |
| Mark passed | the two names joined by a dot, "Keep it fresh: come back to it in a few days." | the Hindi name; a line only when a chapter opens |

Kept: the names of things, numbers, the one action, warnings, and the words that say how to earn an achievement.
Not changed: the questions, the packs' own texts (the content's owners write those), the help, privacy and terms pages.

### 12.15 The quiz on Brilliant's rules (3.32.0)

The owner (15 Nov 2026), after the side-by-side: practice is a game, not a test (no A B C D, no clock: both stay in the
full paper, which is the real test); Check in the neutral ink and the choice in the flame; every change animated in an
order, short, as in Brilliant; the right answer's sheet vivid; a wrong one shaken, felt, and given one more try with the
wrong option faded out; Check before a choice lighter still. Studied from the owner's two Brilliant recordings, frame by
frame (50 frames a second), and their screenshots, measured at 3x.

**Why IOPET did not look like Brilliant though it copied it**: Brilliant's loudness follows the moment (an option at rest
is as quiet as a panel; the student's choice is coloured; the next step appears only when it is possible), and five of
IOPET's own rules said the opposite (controls darker than panels, a readable not-ready button, orange for the button to
press, a grey choice, letters and a clock). Those rules are changed here, not only the pixels.

| | Brilliant (measured) | IOPET 3.32.0 |
|---|---|---|
| Bar above the question | grey X, grey dots, no clock | a plain grey X (no ring), one dot a question (3.34.0, §12.17); no count, no clock, no chapter name |
| Where the answers are | the lower third, ~89 px above the buttons | pushed down to the buttons, the free space above them |
| An option at rest | 2 px `#E5E5E5`, regular weight, no letter | the panel's edge (`--edge`), regular, no A B C D |
| The choice | blue border and tint, at once | the flame's border and tint, in one `--t-state` |
| Check | not ready: `#F2F2F2` / `#C2C2C2`, flat; ready: charcoal `#383838` with a 4 px edge | `--off` / `--ink-off`, flat; ready: `--neutral` (light `#363636`, dark `#E5E5E5`) rising in 180 ms |
| Skip | 2 px border and a 2 px lip | the same, `--edge` |
| After Check | the answer changes at ~140 ms, the sheet comes up at ~220 ms (280 ms), its button lights and the XP rises at ~500 ms | the same order; since 3.43.0 on the beats of IOPET's own sound (§7c): `--q-ans` 60, `--q-mark` 60, `--q-sheet` 60, and since 3.340.0 `--q-go` 260, `--q-xp` 340 ms |
| The mark | a ✓ or ✕ on the card's top-right corner | the same (`.opt-mk`); since 3.55.0 it comes in as Brilliant's (the tick at once, the disc fading in) |
| Right | the sheet `#D3F5DD` / `#00350D`, button `#29CC57`, "+15 XP" as green words | Brilliant's green one step brighter since 3.42.0 (§2): `--right-sheet`, `--right` on `--right-lip` with white `--on-right` words; the right option in `--right-sheet` / `--right` with a white ✓ on `--right-lip` (§0 7), the XP as words in `--right-ink` (no pill), no icon by "Correct!" |
| Wrong | "Not quite", Try again; the wrong option fades at ~550 ms (250 ms) and keeps a grey ✕ | the same; a neutral sheet; since 3.56.0 the option fades at once, from the flame, with a grey ✕ (no red, no shake; the owner) |
| The sheet's place | it covers the buttons; nothing on the page moves | the dock is as tall as the sheet (`padding-top:88px`, 76 on a short phone, §5b); the sheet slides up inside it, over Skip and behind the button, which stays (3.340.0, §7c) |

**Where a motion ends is the rule itself** (3.33.2, the owner's bug): the faded wrong option's grey line and grey ✕ are
written in its rule; the motion only leads there from the red. A look held by an animation (`forwards`) is lost when
motion is off (Reduce animations, a phone set to less motion): a thin red line and a red ✕ stayed.

**One more try**: a first wrong answer gets "Not quite" and Try again (no "Why?": it would give the answer away). The
wrong option stays out (faded, a grey ✕, not tappable); a second Check shows the result and the right answer; Skip on the
second try shows it too. Only the first answer counts: XP, the right answers that pass a Mark, mastery, the set's score,
the review. Counting the second try would let two guesses out of four pass a Mark.

**The sheet** is one height in every state (the explanation is one tap away, "Why?", on a right, a final wrong or a
skip), so the answers never move when it comes; the page never scrolls under it. Opening "Why?" takes it to another height, on the
student's own tap (gliding since 3.340.0, its button still).

**No step in one picture** (3.320.0, the owner: "every small glitch"). A choice changes the options that stand there (`optsPick()`; the page is not drawn anew): the line and the words of
the chosen one go over in `--t-state`, the others step back to their 65 % in the same tap and stay there when the choice changes, and Check alone gets ready and rises.
After Check every option sets out from what it showed: the others from their 65 %, the one chosen from its charcoal, the one already found wrong at its 40 % all the time.
Under the coming sheet Skip and Check turn grey out of what they showed, the ring in Check into its word (3.340.0: so at the Try again sheet; at every other one Check's grey
stays in front of it, the ring turns into the word Continue, and Skip fades). At Try again the page under the sheet turns while the sheet goes down (`qBack()`), not after it.

**Not taken**: Brilliant's mascot and its help chat; the progress dots (a set of 12 keeps its line); amber for a miss
(too close to the flame, which is now the choice).

**Next**: practice as a game, built in 3.33.0 (§12.16).

### 12.16 Practice as a game (3.33.0)

The owner (18 Nov 2026): practice should be a game in which the student arranges, settles, matches or fixes the answer;
only then is it a real test of knowing. Picking one of four lets a student eliminate and guess; building the answer does
not.

**Made from the questions as they are.** Nothing new is written and nothing in the bank changes: `gameOf()` reads a
question and makes it a game when it safely can, else it stays a choice. 140 of the 477 NMMS Hindi questions (29 %):

| Game | Made from | The student | Count |
|---|---|---|---|
| Order | "arrange <b>(1) … (2) …</b>" with orders as options (`2, 5, 4, 1, 3`) | puts cards on a ladder in order: a tap picks a card up (the flame), a tap on another swaps them; or drags it onto another | 26 (word sequence, dictionary order) |
| Spell | a code or word of capital letters (coding-decoding, alphabet, word making) | builds it from letter tiles: its letters and 3-4 traps from the wrong options; or exactly the letters the question gives ("arrange UNPKIPM") | 19 |
| Number | a worked-out number (ranking, arithmetic, counting figures, maths operations, alphabet, Venn, directions, calendar, blood relations) | types it on the app's own keys (a phone keyboard would cover the question and move the page) | 95 |

**When a question stays a choice**: it points at its options ("इनमें से", "विकल्प", "which of these"); it is a pattern
to be guessed from examples (series, analogy, missing number, "if 64 × 52 = 17 … then 84 × 37 = ?"), where the options
tell which pattern is meant and a typed answer could be right by another pattern; two options are the same; it is in a
full paper (the real test is four options). A question may say `g:'mcq'` (stay a choice) or `g:'game'` (be a game in any
chapter). CI (`check.js`, 2c) plays every game once, right, and fails if it does not give the question's right option.

**The pieces are the quiz's own**: a card is an option's panel; a tile and a key are Skip's panel with its 2 px lip (a
thing to press); an empty place is a well (`--fill-2`), the next one marked by a flame line under it; the student's own
move is the flame; a grip (six dots) says a card can move, the caret says "type": no line of instructions. Check
rises once the game is complete (a first move for an order; every place filled; a digit typed).

**Motion**: a tile or card glides to its new place (FLIP: measured before and after, transform only, the pop spring,
250 ms; since 3.317.0 not a letter typed or taken back: it stands in its place at once, as a figure in its box, §0 row 12); after Check the places light one after another (`--q-step` 40 ms), colours only since 3.56.0 (nothing swells or
shakes; a wrong one turns red with its ✕; §12.15 timeline). Nothing on the page moves when the sheet comes or on Try again (measured at 320, 360 ×
640, 360 × 790, 412: 0 px). A game that does not fit a short screen starts scrolled by no more than the bar above it,
so the question stays in sight and every key is above the buttons; below 720 px tall the game sits a little closer.
3.320.0 (the owner: "every small glitch"): the game is drawn anew at each answer, so its pieces are looked at first (`gLooks()`) and each goes on from there to its new look
(`gGoOn()`): its line, its strike and its fading in `--t-state`; a mark or a number that is gone fades out where it stood; a place green already stays green. A letter that
goes home to its key at Try again, or out of its key to its place as the answer is shown, is never squeezed or drawn wide (`gHold()`): its tile changes its shape round it, and the key's face and lip
come round a letter coming home. A letter touched on the Try again sheet is typed before the page is drawn, as a figure is, and stands in its place at once (§0 row 12). The keys come back as the sheet goes.
The page is drawn anew 100 ms after that touch, with the sheet still on its way: the sheet goes the rest of it over the new page (`sheetOn()`, the same motion from the same moment; it was cut off with 38 px of it to be seen).

**One more try** (as §12.15): the places found right stay, green and locked; wrong letters go back to the tray, wrong
cards stay to be swapped, a wrong number is shown struck through. A second miss is seen (700 ms), then the answer
settles into place before the student's eyes; Skip shows it the same way. Only the first answer counts. The review shows
the student's own answer as they built it, even when it is none of the four options.

**Not built yet**: match (pairs) and fix-the-mistake need questions written for them (the questions chat); a number
line, a balance or a Venn to fill need drawings that take answers.

### 12.17 The set's dots (3.34.0)

The owner (18 Nov 2026), on Brilliant's lesson bar: the line and its count (10/12) give way to one dot a question, and the
X steps back. The dots say what happened without a word.

| Dot | Means | Look | Motion |
|---|---|---|---|
| Faint | not reached yet | `--fill` (#F3F3F3 light, #222 dark; Brilliant #F2F2F2) | none |
| Ringed | the question now open | `--line-2` (#C7C7C7 / #3D3D3D; Brilliant #CCC) inside a 2 px ring of `--fill`, 3 px from it (a `--bg` gap) | the ring opens in one `--t-state` when the question opens |
| Green | the first answer was right | `--win` | 3.34.2: the green grows out of the dot's middle (scale .15 → 1.08 → 1) over the grey, in `--t-dot` 460 ms on `--ease-dot` (an overshooting curve, smooth at any frame rate), from `--q-ans`; it is opaque within 90 ms. Transform and opacity only, so the graphics chip draws it at the screen's own rate (60 to 144 Hz), even while the page is busy (tested: it went on growing through a 650 ms block of the page) |
| Dark grey | the first answer was wrong, or it was skipped | `--ink3` (#6A6A6A / #8F8F8F; Brilliant #666) | none: at once and still (the owner) |

- **Only the first answer counts**, as everywhere (§12.15): a right second try leaves its dot dark grey.
- **Size, measured on the owner's screenshot**: dots 3.5 % of the screen wide, with two thirds of a dot between them. In
  IOPET: 12 px with 8 px gaps. A set of 12 on a 360 px phone makes them 10 px, and on 320 px 8 px. They shrink (gaps 4 px)
  when a set is long. A set too long for 6 px dots (a pack's) gets one thin piece a question, filling the row.
- **The row** sits centred on the screen, between the X and an empty place of the same width (a grid of 44 px | 1fr | 44 px).
  `role="img"` reads "Question 4 of 12".
- **The X** (FINAL, §0 5; its drawing is in §12.18): `--ink`, its round of glass only under the finger (§0 69; a faint grey under 3:1 until 3.334.0).
  It stands on the dots' line, 12 px further left than the page's side; the place to tap (44 px) moves with it.
  The owner thought of taking the X away (Android's Back also quits). It stays: an installed app on an iPhone has no Back,
  and Back quits safely only where the browser lets the app catch it.
- **Not taken**: Brilliant joins a run of right answers into one green bar. The owner asked for dots only.
- A full paper keeps its own bar: 90 dots would not fit. (3.50.0, the owner: replaced by a row of dots that scrolls, §12.21.)
- **The question under the dots (3.38.0, the owner):** 40 px under the header (`.qz>.q-body`; 24 before). It starts
  56 px under the dots, 4 times as far as its own figure is from it (14 px). The dots are where you are; the question
  is what you read. (3.39.0: the room above and below the question and its answers is shared, §12.19.) A long question
  scrolls 16 px sooner on a small phone. The number pad, the tiles and the cards of the games stay clear of the buttons
  at 320 x 568 to 412 x 915.

### 12.18 One navigation mark, two states: the X and the Back (3.35.0, simplified in 3.37.0)

The owner (19 Nov 2026): the practice X and the Back of the page under it are one component in two states, joined by a
morph. 3.37.0 the owner, after a recording of 3.36.0 (its circle came and went, the mark glided, its colour changed): "keep
it simple": the left chevron becomes an arrow (←), the same size, in the same place, everywhere, and the transition between
X and ← is smooth.

**One drawing, twins.**
- **The glass** (3.337.0, §0 69): both stand alone in `--ink`; under the finger a 44 px round of glass comes behind them (3.334.0 had a patch there at rest).
- **The Back** (`arrow`, ←): 30 px, 12 px higher and further left than its place (the button at 12,12 on a
  page with 24 px sides; its drawing at 19,19). 3.305.3 (the owner, 24 Dec 2026: "the shaft's length is right, the fins are too
  long; bolder, the same darkness, sharp edges"): a 2-unit line (2.5 px; it was 1.4), square ends and a sharp point, arms 4.29
  units each way (they were 6), as long over all as before.
- **The X** (`close`): FINAL (§0 5). 3.307.1 (the owner, the same day: "as bold as the arrow, its structure the same as the
  arrow's, its edges as sharp, 100 % consistent"): the arrow's line and square ends, and each of its four arms is one of the
  arrow's fins. So the X's right half **is** the arrow's head, both are 12.5 px tall, and both hold as much ink (24.3 and 24.1
  units of line). It was 23 px drawn, with a 1.73 px line and round ends.
- **One place, to the pixel** (3.307.1, the owner: "not one pixel off"): one box of 30 px at whole pixels for both, on every page, in
  every set, paper and Training. Before, the 23 px X stood half a pixel to the right and down, on many phones one pixel up, and
  Training's own page had it 4 px to the left and down, and on phones of 340 px or less the sign-up pages' Back stood 8 px to the
  right. Measured on the drawn pixels of 20 pages and sets, 320 to 412 px, 2 to 3 pixels a px: one centre, one top and one bottom.
- **Their drawing is held in `LI_PATHS`**, line and ends too, so it is the same wherever it stands: the open cover's Back (22 px) and the
  small cross of an error line in a form (`.au-err-ico`).
- **Every Back** is this one: the 19 page headers (`subHead`), the sign-in pages (`backBtn`), the chapter page, Review.
- **A page header with a title** (Settings, Account, Review answers and the rest): the title stays on the arrow's line,
  beside it (the header 12 px higher, the title 12 px from the button), and the page under it keeps its 16 px (§12.5).
- **A row's ›** (`rowGo()`, 3.308.0, the owner, 24 Dec 2026: "its edges as clean as the arrow's and the X's, the same size, length and
  boldness; its contrast exactly its panel's border"): the arrow's own head turned round (4.29-unit fins, the 2-unit line, square ends,
  a sharp point), as large as there (1.25 px a unit), in the 20 px place it had, so no word moves. Its colour is a row's quiet grey, `--pg-line` = `--fld-note`, on a page of panels (§0 row 46), `--edge` elsewhere, and
  `--line-2` on a course's row (an orange line round the current course does not colour it). Every row that opens something has this one:
  the menu's rows, Achievements, the courses, a Help question (turned down, and up when open), the nudges, a paper not begun. On a page all
  stand in one column and in the middle of their row. It was a round 1.7 px line in `--ink3`. Under 3:1 on purpose: the whole row is the button, its words name it.
- **Not the Back** (left as they are): the review pager's ‹ › and the paper's "‹ Previous / Next ›" are a pair that step
  through questions; they stay chevrons, 30 px with their own thinner line (1.4 units).
- **One tap is enough** (3.312.0, the owner: "one tap does nothing, it takes two"): every Back and X, and the three marks on the You tab's
  cover, is tapped when the finger is let go on it (up to 8 px beside it), though it slid meanwhile, and also right after a swipe or a pull;
  never twice; gone off it, not at all (`tap1Down`, `tap1Up`, `tap1Click`; `touch-action:none` on them, so the phone does not take the slide for a
  scroll). The end of a swipe is still not a tap (§0 19). 3.315.0: the four tabs of the bottom bar the same; there a tap was lost as well while the page still
  glided, as the phone only stops the glide with it. 3.341.0: all of them are heard as the finger lifts (until then the phone's own click was waited for, 50 ms at the most).

**The morph (in place).**
- **X → ←** (starting from the chapter page, Review, the paper page, Training; or the other way): the X is three strokes: its
  right half (a <) and its two left half-strokes.
  - The < slides left and is the arrow's head, as it is: not one of its points moves against another (3.307.1).
  - The two left half-strokes slide down and up onto the head's two arms. Each is one straight line with its arm all the way, so
    the X's two lines are seen to shorten into the arms. Once they lie there (0.8 → 0.95 of the time) they are let go, so no line
    is drawn twice.
  - The shaft slides out of the point as the point moves.
  - The mark's top and bottom edge stand still, and its middle too.
  - ← → X is the same, backwards.
- **Nothing else moves**: its patch stays (it only comes back from the size it had under the finger), no glide, no colour change (the two states share place and colour). If the
  page left was scrolled so the mark was not in its place, the mark slides back to it (the only case). Where the two do have another colour (the black arrow on
  the sign-in picture), it goes over with the page (3.320.0; it was the new one at once, unseen on the old page).
- **Not used**: a turn of the whole, a crossfade from one icon to the other, a swap.

**How it is drawn (smoothness).**
- **Strokes** (3.307.1): each stroke is one small drawing, drawn once where it will end, and then only slid (`translate`); the shaft
  slides in a window that goes with the point. Transform and opacity only: the graphics chip moves them by itself, at the screen's own
  refresh rate (60, 90, 120, 144 Hz), and goes on while the phone still builds the page. Measured with the page stuck for 300 ms in the
  middle: a new place in every frame. (3.305.3 drew the strokes again for each frame: there the mark stood still for 170 ms, then
  jumped.) No frame loop runs, and nothing is drawn when nothing moves.
- **Where it is drawn** (3.307.1): inside the phone, over the page and under the top fade and the sheets, on the screen's own pixels,
  as the real mark is.
- **The hand-over**: the overlay and the real mark change places in one frame (two animations started together end
  together). A crossfade of two copies was measured to lighten the mark for about 60 ms, so it is not used. The real marks are drawn
  of the same strokes as the moving one, so no pixel changes (at most 2/255; 3.307.1, eight changes on four screens). `check.js`
  ("every course alike") fails if one does.
- **Timing** (3.307.1, the owner's rule of 24 Dec 2026: an animation is ultra smooth, and takes no more time than it needs): 300 ms on
  `cubic-bezier(.35,.1,.55,1)`, the pace of a page out of its mark (§7) as one curve: soon up to speed, then even, a soft stop. It is
  over with the page it belongs to (its dock is in at 240 ms, the mark is 94 % of the way there by then). It takes less time than
  before, and yet its largest step from one picture to the next is smaller: 8.9 % of the way at 60 Hz, under 2 screen pixels.
  - **Before (3.38.1 to 3.307.0)**: 420 ms on `--ease-std`; its largest step 10.8 %, and it was still moving 100 ms after the page stood.
  - **Before (3.35 to 3.38.0)**: 380 ms on `cubic-bezier(.2,0,0,1)`. 60 % of the change came in its first 100 ms and
    the rest in a tail too small to see. On the owner's screen recording (30 frames a second) that was two frames: a
    jump, not a morph.
  - **The lesson**: a morph is judged at real speed, frame by frame, the way the phone shows it; frames slowed 20x hide
    a jump.
- **When there is none**: with Reduce animations or the phone's reduce-motion, there is no morph (from 3.307.1 on the way into a
  question too, where a question's own motion plays all the same). There is none either
  where the other screen has no mark (Home, a tab). A morph still running ends with any new drawing.

**Carry-over:** whenever the screen changes (`paint`) and both screens have the mark in their top-left corner, the mark
carries over; it is never drawn again with the page. Between two of the same state it stays, held as its own drawing,
while the page comes in under it: the next question's X, the summary's X after the last question, and the next page's ←
never flicker.

| From | To | The mark |
|---|---|---|
| chapter page ← | the set | morphs into the X, in place |
| the set's X (X, Quit, the phone's Back) | chapter page | morphs into ←, in place |
| a question's X | the next question's X | stays |
| the last question's X | the summary's X | stays (they share the place) |
| summary X | Review answers ← | morphs, in place |
| Review ← | summary | morphs into the X |
| paper page ← | the paper's X | morphs, in place |
| chapter page ← | Training's X | morphs, in place (3.307.1; it faded before) |
| a page's ← | the next page's ← (Settings → Account) | stays |
| a tab | a page with ← | none: ← comes with the page |
| summary X | Home | none |

### 12.19 The question and its answers are one group (3.39.0)

The owner (19 Nov 2026): a short question (one or two lines) left a big gap before its options, which sat at the bottom by
the buttons, and the eye had to travel a long way down to find them. Tiring, and a flaw in the hierarchy.

**Brilliant, measured** (the owner's 163 s screen recording, every quiz screen; 388 x 854 frames):
- The question, its figure, the answer box and the keypad or the choices are one block. Inside it the gaps are small: about
  60 px from the question to its figure, 14 to 27 px between the answer box and the keys or choices.
- The block stands in the middle of the room between the progress bar and Skip / Submit. Its height went from 382 to 554
  px, and its middle stayed at 448 to 453 px every time. The room left over is shared: 95 to 179 px above, 52 to 140 px
  below (above : below about 1.3 to 1.6).
- The answers never wait at the bottom; Skip and Submit do.

**The research behind it:**
- Proximity (Gestalt; Nielsen Norman Group): things that sit close are read as belonging together, and space separates
  groups. A question and its answers belong together; the dots and the buttons are other groups.
- Touch (Steven Hoober, from millions of measured touches): people tap the middle of the screen most surely (about 7 mm
  there, 12 mm at the corners) and prefer it. Answers in the middle are easier to hit than answers by the bottom edge.

**IOPET's rule:**
- The question (`.q-body`, with its figure) and its answers (`.opts`, or a game `.gm`) are one block.
- **Inside the block, space by kinship (3.39.1, the owner's pick out of four: 16/40, 24/48, 32/64, and Brilliant's 48/24).**
  Each step out is about twice the one inside it, so the eye reads three parts, not one lump:
  - the options among themselves: 8 px;
  - the question to its figure: 24 px (with it, yet its own part);
  - the question, or its figure, to the answers: 48 px (32 for a game on a short screen);
  - the block to the dots and the buttons: what is left of the room, about 100 px and more.
  3.39.0 had 10 / 32: it read as one big block. Brilliant's 48 / 24 was not taken: there a figure is often part of the
  answer (a scale, an equation); in IOPET's questions the figure belongs to the question.
- **3.51.0 (the owner): Skip and Check are not a panel pinned over the page.** Pinned, with the page's colour behind
  them, they covered the last options of a long question (a figure and four options: measured on the 131 NMMS questions
  with a figure, options were hidden on 14 at 780 px, 96 at 640 px, 110 at 568 px). Now the row stands in the page's own
  flow (`.qz>.q-dock:not(.res){position:static}`): at the bottom when the block fits (every number below unchanged), after
  the options when it does not, and the page scrolls; choosing brings the whole row into view (Check keeps its 20 px over
  the bottom). Brilliant has no such panel. The result sheet is unchanged.
- **3.54.0 (the owner, his phone, a question with the number pad): Skip and Check stay pinned at the bottom, and only
  the two buttons take room.** The row in the flow (3.51.0) still had the page's colour behind it, from 88 px over the
  buttons (the room kept for the result sheet) to the bottom, and it was drawn over what touched it: the last row of
  keys lost its 2 px lip, so the keys looked cut. Now the row is pinned again (`position: sticky`, so it never leaves the
  bottom while the page scrolls, and at the end of a long page it rests after the last option, so nothing stays hidden)
  and has no colour of its own (`background: transparent`); the empty room in it lets a tap through to the page
  (`pointer-events: none`, the buttons `auto`). A long question passes behind the two buttons while it scrolls and is
  seen around them. Choosing an option no longer scrolls the page (the row is always in sight). Measured, light and dark,
  320 x 568, 360 x 640, 412 x 904: the keys' lip drawn whole; an option seen above the buttons taken by a tap; at the end
  of the scroll the last option 76 px over Skip; the page still after a choice; the result sheet where it was. A paper
  keeps its row in the flow, as locked (§0, 9). The other docked pages (Start, the summary, Review's Done) are unchanged.
- The block stands in the room between the header and the dock. The room left is shared two parts above, one part below
  (the page's own `::before` and `::after`, `flex: 2` and `flex: 1`). The dock keeps its 88 px for the result sheet below
  that, so the block sits a little above the middle, as Brilliant's does.
- **What is typed key by key waits by the thumb (3.39.1, the owner).** The number pad and the letter tiles are tapped
  again and again, so their block stands at the bottom of the room (`.q-thumb`: all the room above it): the keys end 88 px
  over Skip / Check (the room the result sheet needs), in the lower third of the phone. The question stays 48 px over its
  answer box. A one-tap answer (the options) and the cards of an order game stay in the middle (§ above).
- The question is never closer than 40 px to the dots (§12.17).
- A question too long for the room starts 40 px under the dots and the page scrolls, as before.
- **Nothing moves after the question opens.** The block stays put when an option is picked, at Check, and at Try again.
  When Why? makes the result sheet longer, the room above the block is held (`.held`, `--q-held`), so the longer sheet
  takes the room below it. Only if the sheet would cover the answers is the block lifted, just far enough to stay 16 px
  clear, in the same frame. Before 3.39.0 the options jumped 63 px at Why?; now 0 to 29 px, and only when they must.
  3.40.2 (the owner's bug, a video): Why? pressed again and again lifted a number or spelling game 16 px each time, and
  the dock floated up off the bottom (191 px after 10 presses). Held, the room under the block gives and takes
  (`.held::after{flex:1 1 0}`), so the dock stays on the bottom. Folding the reason puts everything back where it was
  before Why? (the keys back by the thumb, §12.19 above); open again, the same one place. Two states, never a climb. The
  held room is kept with the question, so a redraw (a game's answer settling 700 ms after a second miss) does not move
  it either. Measured: 8 presses, the options and every game, 320 x 640, 360 x 791, 412 x 915: folded = where it was,
  open = one place, the dock 0 px off the bottom every time.
- **A tap on the page puts the sheet away** (3.40.2, the owner: a student tapped near the options after a wrong answer,
  expecting the sheet to go down). The tap does what the sheet's own button would, and nothing else:
  - "Not quite": a tap anywhere on the page outside the sheet is Try again. A tap on another option is Try again and
    that option chosen (Check is ready); a tap on the option found wrong is Try again only.
  - Why? open: a tap outside the sheet folds the reason away; the sheet stays. With the reason folded, a tap on the page
    does nothing (Continue is the way on, as before).
  - The X at the top keeps its own tap (it asks to quit). A paper has no sheet, so nothing changes there.
  - An option that cannot be chosen is `aria-disabled`, not `disabled` (a disabled button gets no tap at all, so the
    page could not hear it). It looks and reads the same (checked pixel by pixel, light and dark).
- **A double tap presses one button** (3.40.2). When the dock changes under the finger (Check → Continue, Skip →
  Continue, Try again → Skip | Check), its buttons wait 300 ms (the same wait as after a new screen), so the second tap of
  a quick double tap cannot press the button that has just come into the same place. Before, with motion off, Check
  tapped twice went on to the next question unseen, Skip twice did the same, and Try again twice gave up the second try.
  The options and the page answer at once; a tap after the wait is taken. 3.340.0: a button that comes grey answers as it lights (Continue, 260 ms after the answer is drawn). After Continue the next
  question's options answer after 300 ms, as before, its Skip and Check after 450: a second tap on Continue, however quick, neither skips that question nor goes two steps on.
- **Measured on IOPET's questions** (light and dark, 320 x 568 to 412 x 915):

| Question | Size | Question to options before | Now |
|---|---|---|---|
| Two lines (relations) | 360 x 760 | 280 px | 32 px |
| Two lines (relations) | 412 x 915 | 467 px | 32 px |
| Three lines + number pad | 360 x 760 | 212 px | 32 px |
| Two lines + figure | 360 x 760 | 161 px | 34 px |

  The games' keys, tiles and cards stay clear of the buttons at every size.
- **Not taken**: the options right under the question with all the room below them (the screen looks top-heavy, and on a
  tall phone the answers end up far from the thumb); the question moved down to the options (the reading would start in
  a different place on every question, low on the screen).

### 12.20 An exam's picture card: NMMS Bihar (3.49.0, the owner)
The owner's picture (made with ChatGPT; the boy cut out of it and traced to `nmms-boy.svg`, 73 KB, about 24 KB on the wire,
kept on the phone by `sw.js`) and the owner's words, set in the app's type. An exam with `banner` in `EXAMS` is shown in
Competitive exams as this card in place of its row (only while it is open).
- **What speaks, in order:** the prize is the loudest; "Bihar NMMS" is quiet, on one line, in one dark colour: the dark
  of the boy's bag (`--nm-ink`), NMMS a step heavier. Nothing else: no extra line, no "Current" chip. Few colours in the
  words, few things on the card (the owner; a charcoal field with children under the prize was tried the same day and
  dropped as crowded).
- **The prize:** WIN in green (`--nm-win`, the caps spacing `--ls-cap`), then ₹48,000 at 36 px (32 at 320 px, 40 from
  400 px) in steel: ₹ and figures in one dark brushed-steel fill (`--nm-steel`), raised from the card (`--nm-raise`: a
  light edge above, the plate's thickness and a soft shadow below), as if cut from a steel plate. A glint of two white
  stripes crosses it (`--nm-glint`), 1.1 s of a 3.6 s loop (`--t-shine`), after 0.6 s. It stops with Reduce animations
  and with the phone's reduce-motion; a phone that cannot clip a gradient to text shows flat steel (`--nm-steel-flat`).
- **The disc** (`--nm-sun`, the brand's orange, flat): large, behind the whole boy, and reaching under the prize's last
  two figures (about 55 to 65 px of the prize stands on orange at 320, 360 and 412 px), so the prize stands on two grounds
  and reads first; it stays clear of "Bihar NMMS" (at least 20 px). Measured at the three widths; at 320 px its place is
  set apart. Light mint (`--nm-bg`) everywhere else, in both looks.
- **Your own course:** the brand's orange line round the card (2 px), as on a row; no other card carries orange.

### 12.21 A full paper in the quiz's look (3.50.0, the owner)
The owner: a paper should read like a set (§12.15): the question and its options in the same type and order, so the
real test feels like the practice. What stays the paper's own: answers are checked only at the end, the time, any
question open at a tap, and Submit.
- **The question and the options as in a set:** `.page.practice.qz.paper`: no card round the question, no part name, no
  "Question 5"; the options without their (1)–(4) (four short ones in a 2 x 2 grid, others in a column); the chosen one is
  the flame (`.qz .opt-btn.sel`, its tint comes in as in a set). Review keeps its own look.
- **The answers in one place (3.247.0, the owner, 14 Dec 2026):** in every question of a kind, in a set and a paper, the options
  stand in the same place and size. A drawn option is 128 px tall (`.qz .opts.grid:not(.short) .opt-btn`). When a question
  would push them down (a short screen), `qFit` draws its figure smaller (to half at most), then its words (to 80 % at most),
  once as it opens, so nothing moves while it is answered. An ordering tile has no grip dots: its number and words only.
- **A cut-piece question (3.258.0, the owner's pick B, 14 Dec 2026):** in every `nm*fp*` question, set and paper, the square and
  every piece are drawn at one scale, 2 px a unit (the square 112 px, a cell 28 px), so a piece looks as big as the part it fills;
  each option is a fixed 96 px tile; a shape too big for its tile makes the whole question (square and pieces) smaller alike.
  The figure is never zoomed apart from its pieces; on a phone too short for it the page scrolls.
- **One dot a question, in place of the bar, "5/90" and the grid of all questions:** a row under the X that scrolls
  sideways (`.p-dots`): 12 px dots on a 24 px step, each one a 44 px place to tap that opens its question. Answered: the
  flame; not answered: `--fill`; the open one: the set's ring (`--line-2` in a ring of `--fill`, the flame if answered).
  Drawing a question brings its dot to the middle of the row. The row fades at its two ends. The set's dots (FINAL 4) are
  unchanged.
- **The time** (`.p-timer`, right, its centre on the X's line): no capsule (the owner took it away), the figures 20 px
  bold (`--fs-xl`, 35 % larger than the 15 px first tried), even width, in the ink at 65 % (35 % less contrast: the time
  is there, never shouting). A figure that changes turns over: the old one goes down and fades, the new one comes in from
  above (`--t-pop`; transform and opacity only); with Reduce animations or the phone's reduce-motion it is simply
  replaced.
- **At the bottom, as in a set** (the owner): Skip, and Next in Check's place and look: not ready until an option is
  chosen, then it rises in the neutral ink. Skip leaves the question without an answer (a choice made is taken back), so
  its dot stays grey. There is no Previous: the dots go back. The row is in the flow of the page, not pinned (on a small
  phone a long question would otherwise hide its last option).
- **Submit** (the owner): after the last question, and from then on after any question (Next or Skip), the bottom becomes
  a sheet like a set's result sheet (`.q-result.p-end`, the neutral `--miss-sheet`): "12 not answered" (or "All 90
  answered") and one big Submit (`.qr-go.plain`, as Continue). Nothing else beside it, and no box asking again: Submit
  opens the result at once. The grey dots show what is left; a tap opens the question, and its Next comes back to the
  sheet. "Seen to the end" is kept with the saved paper.
  3.320.0 (the owner: "every small glitch"): the sheet comes over the buttons, which step back under it as a set's do; the question glides the little it stands higher, with
  the sheet; a dot or a swipe takes the sheet down over the question it opens (`paperEnd()`, `paperShut()`, which goes by `sheetOn()` as a set's sheet does). All three were one picture.

### 12.22 The dots follow the finger (3.52.0, the owner)
On a small phone a 12 px dot is hard to hit. So a finger put on a row of dots (a paper's, or a set's) and slid sideways
chooses the dot under it as it goes:
- **A paper** opens that question at once; **a set** shows an answered one again, as a tap on it does (§0, 4), and comes
  back to the open question over its own dot; the dots not reached yet are passed over (the open one stays).
- **Each new dot is felt**: the short knock of a choice (`sense('select')`, the haptic switch in Settings applies).
- **Near the ends** of a row that scrolls (32 px), the row moves on by itself under the still finger, faster the nearer
  the edge; let go, and the chosen dot settles in the middle (smoothly; at once with Reduce animations or reduce-motion).
- **What stays as it was:** a tap is still a tap (a slide of 6 px or more is a slide, and the tap after it is not taken);
  a move that starts up or down scrolls the page (`touch-action: pan-y` on the rows); the page is drawn at most once a
  frame while the finger moves (a paper's page takes about 2 ms), and the row keeps its place under the finger.

### 12.23 A question's text as big as Brilliant's (3.53.0, the owner)
The owner, beside Brilliant on the same phone: Brilliant's options and keys are smaller than IOPET's, "not so small that
they are not read, not so big that they take the room and the child's attention"; IOPET's key figures (1 2 3) were far
too big for their keys. Measured on the owner's screenshots and IOPET at the same scale (1080 px wide, a 412 px phone;
the height of a figure):

| | Brilliant | IOPET before | IOPET now |
|---|---|---|---|
| A key's figure (`.gm-key`) | 34 px | 47 px (24 px, 600) | 33 px (`--fs-lg` 17 px, 600) |
| The typed answer (`.gm-field`) | 34 px | 56 px (28 px, 700) | 40 px (`--fs-xl` 20 px, 700): one step over the keys, it is the answer |
| Four short options (`.opts.grid.short`) | 35 px | 39 px (20 px) | 33 px (`--fs-lg` 17 px, as an option in a column) |
| A letter tile (`.gm-tile`) | (none) | 24 px, 700 | `--fs-xl` 20 px, 700, as the typed answer |
| The question (`.q-text`, FINAL 6) | capital 40 px | capital 38 px | unchanged: already Brilliant's size |

- Only the letters changed: the keys stay 48 px, the field and the tiles 56 px, so nothing on the page moves (the caret
  is as tall as the line: 24 px). The weights are as they were. A paper's options follow a set's (§0, 9: "as in a set").
- **Every phone the same size of letters**, 320 to 430 px wide (checked at 320, 360, 375, 412, 430): as Brilliant and
  the phones' own apps do, a letter keeps its size from phone to phone and the page gives the room (at 320 px a key is
  41 px wide and its figure fits). Measured: every key, field, tile, card, option and the dock in the same place as before,
  to the pixel (320 x 568, 412 x 915).

### 12.24 A tablet sets itself up (3.58.0, the owner)
The owner: the app must look right on a small phone, a big phone, a tablet and an iPad, standing or lying; "text bigger or
smaller is not what matters, we can move things" (his brief and two prototypes, 26 Nov 2026). Until 3.58.0 a tablet showed
a 390 x 844 phone-shaped frame in the middle of the screen.
- **A phone: nothing changes.** Every size below applies only from 500 px wide and 560 px tall (`FRAME_MQ`). Measured: 36
  screenshots of the old and the new app (412 x 915 and 360 x 760, light and dark, nine screens) are the same to the pixel.
- **Standing** (and every page but a set or a paper when lying): the phone's own page, the full height, a little bigger:
  CSS `zoom` on `.phone`, `--k` = the height / 900, between 1 and 1.25 (an iPad 820 x 1180: 1.25, the page 515 px wide in
  the middle, a hairline on each side, the ground beside it). The reason under Why? may take 55 % of the height (38 % on a
  phone).
- **Lying** (900 px and wider, landscape): a set or a paper uses the width (`.phone.wide`, a grid): the X at the top left,
  the dots on top (a paper's across the whole width under its time), the question in the middle of its side, the answers on
  the right (380 px) with Skip | Check right under them; after Check the result and Continue (or Try again) in that same
  place, as a card. Why? opens the reason as a panel the page's height on the right half; the question moves to the left
  and stays whole beside it. `--k` = the height / 700, between 1 and 1.15. Every other page is the standing column.
- **Turning the tablet** redraws at once (`zoomSet` on resize): the zoom and the lying layout follow.
- **The sums done in pixels** (the dots under a finger, a card dragged, the tiles that glide, a sheet pulled down, the
  ripple, the X becoming ← , the room held under Why?, the place of a sign-in message) are done in the page's own pixels
  (`zR`, `zP`), because browsers measure a zoomed box differently (Chrome 128+: the drawn pixels; Safari and older
  Chrome: the box's own). Tested in Chrome both ways (the second with `--disable-blink-features=StandardizedBrowserZoom`, as
  Safari measures): at 820 x 1180, 1180 x 820, 1366 x 1024, 1024 x 1366 and 744 x 1133, a finger slid along a paper's dots
  stops on the dot under it, a dragged card stays under the finger and drops where it is held, a sheet pulled 120 px moves
  120 px, the ← lands on the Back mark, the answers do not move when Why? opens (standing). No script errors. A real iPad
  (Safari) has not been tried yet: the owner's test.
- Not taken: a page wider than a phone for every screen (each would need its own design); the question at the exact middle
  of a lying screen (the answers on the right would cover it): it stands in the middle of its own side.

### 12.25 A figure is drawn lighter than its question (3.60.0, the owner)
The owner, with 14 screenshots of NMMS figures: the figures were too big, their lines too bold and too dark, and the
numbers in them as bold as the lines; they took the eye from the question and crowded the page ("give everything room to
breathe"; "the student who has read the question will still see what the figure shows"). The text in a figure stays as
dark as it was, only lighter in weight, so the words and the drawing read as two different things.
- **Smaller, in the same room:** a figure is drawn at `--fig-k` of its size (`transform: scale`) inside the room it
  always had, so the question, the answers and the buttons stay exactly where they were (the owner: the answers must not
  rise when the figure gets smaller; measured, 11 kinds of figure at 412 x 915 and 320 x 568: every box in the same place
  to the pixel). In a question 80 % (a figure of numbers, `tri`, `circ`, `cross`, `venn3`, 90 %, so its numbers stay
  readable: 13.5 px, the small ones in a ring 11.7 px), in an option 75 % (an 82 px box is drawn 62 px). In an explanation
  a figure keeps its size.
- **Slimmer, softer lines:** the lines are `--ink2` (`#4D4D4D` light, `#B4B4B4` dark) in place of the ink, and the same width
  at any size (`vector-effect: non-scaling-stroke`): a drawing's lines 1.5 px (2), its dashed lines and a figure of
  numbers' lines 1.25 px (1.6, at 75 %); a filled shape in `--ink2` too.
- **Text in a figure one step lighter, as dark:** numbers and labels at 600 (700, drawn in the 800 face on a practice
  page; labels 800); their colour unchanged. The "?" to find keeps its weight and colour.
- The table of numbers keeps its size and its light lines; its numbers at 600.
- Seen on the old and the new app at 412 x 915 and 320 x 568, light and dark: a figure of numbers, a table, a circle, a
  plus, three circles, a counting figure, a row of boxes, a mirror, figure options of 82, 64 and 56 px; no script errors.

### 12.26 Training: a chapter's playful step before practice (3.206.0; no words 3.209.0; a set of the quiz itself 3.211.0, the owner, 12 Dec 2026)

The owner: IOPET is an Indian Online Platform of *Educational Training*, so training comes first and practice after. A chapter
may have a **Training** step between Mark 1 and Mark 2 (`TRAIN` in `index.html`; the first is टुकड़ों से आकृति, `fp`).

- **Where:** on the chapter page, a row "Training" between Learn (Mark 1) and Revise (Mark 2), its point a three-cell mark.
  It opens once Mark 1 is passed and never locks Mark 2. While it is open and not finished, the page's one button starts it.
- **The quiz's own structure (3.211.0, the owner: "follow the actual app's structure… its Check button"):** `trStart(ch)` opens a
  set of the practice quiz (for a chapter whose levels are all `build` or `pick`; `trGo` sends the others to their screen), one question a level not yet done: the X and one dot a level, Skip and Check (Check lies flat until
  the figure is full, then rises), the result sheet (Correct!, Not quite, Skipped), Try again, Continue and the turn to the next
  level. Nothing is judged before Check, as with an option. A level is not a Mark's answer: no XP, no mastery; a level done (right,
  after two tries, or skipped) is a flag. The last Continue goes back to the chapter; the first time all levels are done, the big
  celebration.
- **No words (3.209.0):** no question, guide, tip, hint or reason on the page; the result sheet's words are the quiz's own.
- **The game `fit`:** one figure (a join level: its four figures, the options) big, ink lines with no colour, a cell up to 48 px
  (36 px for four); the pieces bare in the options' places (a row, or a 2 x 2 grid for a hole). A tap turns a piece 90° (four taps
  round); a drag with the thumb (lifted 28 px above a finger) moves it; let go over a figure it settles on the nearest free place of
  the grid, or goes back. A tap on a piece in the figure sends it back. Pieces in the figure, or the one last touched, look chosen
  (charcoal line, light grey inside). One figure at a time.
- **Check:** right, the whole figure turns the right option's dark green, line too, with a shadow inside and out. Wrong, the
  wrong pieces' lines turn yellow and Try again comes. Try again: the right pieces stay (green lines), the rest go back as they
  were; a piece that is no part of the answer, or a wrong figure, is dimmed as a tried option. A second miss, or Skip: the right
  pieces turn and glide into place.
- **One engine for every figure chapter:** a chapter adds `TRAIN[ch] = { levels: [...] }` with levels of kind `build` (W, H,
  target, frame, pieces, decoys allowed), `pick`/`hole` (N, given, hole, four option pieces, ans) or `pick`/`join` (two or three
  pieces, four option figures, ans). The engine `TRE` (turns, placing, an exact-cover solver) and the game do the rest; the row,
  the button and the checks follow.
- **Four more chapters (3.210.0, the owner, 12 Dec 2026):** दर्पण / जल प्रतिबिंब (`mi`), आकृतियों की गिनती (`cf`), आकृति शृंखला
  (`fs`) and आकृति सादृश्यता (`fa`) have Training in its own screen (3.210.0) (`trmLevel`, level kinds `mtiles`, `mopts`, `cnum`, `fbuild`,
  `fopts`), with no words. Their bottom is the quiz's own: Skip, and Check that waits (disabled) until the figure holds an answer;
  only Check judges. Right: the figure turns green, Continue. Wrong: only the wrong pieces turn yellow, go home as they were and
  dim, and the Try-again sheet shows. A second wrong Check, or Skip: the right pieces move in by themselves, Continue with no green.
  A letter tapped turns as a mirror (left-right) or as water (upside down); an arrow tapped turns 45°, a mark tapped turns black or
  white. A counting figure (3.285.0, the owner, 20 Dec 2026) is counted part by part: a tap on a part selects it, the thumb drawn
  on selects every part it crosses (a tap on a selected part lets it go); a selected part takes the next shape colour (`TR_COL`),
  with no line round it and a shadow (`--tr-drop`: black on light; on dark charcoal grey, `#5C5C5C` at 90 %, so it is seen, the
  owner, 20 Dec 2026, for every Training's figures and pieces; a control such as + keeps the dark shadow in both looks, `--key-drop`). Under the figure, + adds the selection: a small flat key (2D, 44 px until 3.288.0, the
  keypad's corners `--r-sm` and key colour `--kp-key`, the dark shadow `--key-drop`), its + charcoal (`--ink2`), black when pressed. A shape of the
  kind asked (shown by the icon beside the count) counts one; one already counted flashes grey (`--ink2`), parts that are no such
  shape yellow (`--hl1-e`), and neither counts. Check: every shape found? A miss brings Try again; a second, or Skip, shows the
  shapes not found one at a time, the count going up with each: 650 ms apart up to 12 shapes; for more, closer so the whole answer takes about 8 s, never under 200 ms apart (3.285.1, the owner: level 10 was too slow). No corner dots, no number options. 3.288.0 (the owner, 20 Dec 2026): the figure as big as the screen allows with room round it (as wide as the page, 24 px each side, and as tall as the room over the count leaves; only its own extent drawn, 4 px round it), so a thumb lands on the part it means; a selected part keeps its outline in the figure's own line (1.6 px, `--ink`) with no line across its inside, then its shadow; + is 25 % smaller (33 px, corners `--r-sm` × .75) with a darker, wider shadow (`--key-drop`: 0 1.15px 2.3px at 26 %), and it stands where the thumb comes back to: on the selection's side that faces the figure's middle (the centre of all its parts), where the line from the selection's centre to that middle leaves it (a part on the left: + on its right side; the top half: + at the middle of the line under it; a selection in the middle: its lower side); it glides there (`--t-state`) as the selection grows. The count is the keypad's answer bar without the keypad (`.gm .gm-field` with its small box `.gm-box`), low on the screen in the thumb's reach and 24 px over the result panel, so it is seen after Check (3.288.1), the shape asked drawn beside the box; it turns green as the keypad's does when the figure is solved. 3.289.0 (the owner, 20 Dec 2026): no small earlier figures over the figure (the series row is gone; the figure takes that room); three levels for the exam's kinds of question: a triangle cut by its middle line and a line across (6), squares with a slanting line and a thin strip that make no square (5), rectangles with both diagonals (6), each where it fits by difficulty; a level keeps its own done mark wherever it stands (`k`, `trKey`). The letters are the exam's (`[[word:]]`), the boxes and marks are drawn as the series questions draw them.
  3.284.6 (the owner, 20 Dec 2026): in the mirror and water levels, "green" is the image's letters alone (the far side of the
  mirror or the water line), in the right green; no box round the figure, and the word and the mirror MN keep their colours.
  Moving them into the quiz set as games of their own is the next step, so every Training reads as one.
- **Kept:** a level done is a flag (`tr` + chapter + the level as a letter), synced like a passed Mark.
- **Checked:** `check.js` plays every level through the quiz in the browser, turning and dragging the pieces (one drag by touch),
  three misses with Try again, one answer shown after two misses, and that no level shows words.

- **No step in one picture (3.320.0, the owner, 25 Dec 2026: "every small glitch, find it and take it out").** All that rows 28 to 30 of §0 lock is as it was; these were steps between them:
  - Continue turns the page as a set's does, and the X and the dots stand still (3.340.0: the next level slides in over this one, §7c; it went in 200 ms and the next one came). A level opened gets its ring, and a level solved
    by hand its green, as a set's dot does (`dots()`); the sheet comes behind the button, as a set's (3.340.0, §7c). For that Skip, Check and Continue
    stand on a set's line in every Training, 20 px over the foot (in the four Trainings with a screen of their own Skip and Check stood 8 px higher, Continue 4).
  - What gives its place up goes home by gliding (300 ms, `FIT_STEP`): the option or the mark that was in the figure, from there, as big as it stood. An answer that is shown
    first lets what stands in a wrong place glide home, as it stands there, and then takes its steps.
  - A figure drawn anew goes on from what was seen (`trSeen`, `trOn`, `lookOver`): a part turning yellow or green, a Venn's part lit, the shadow of a counted part. A part, a letter or a mark that
    does not change is not drawn anew. A letter of a mirror turns over (it blinked into its other side); tapped again on its way, a letter, an arrow or a mark turns round from there.
  - **A mirror's or water image's letters show their answer one at a time (3.328.0, FINAL, §0 row 63, the owner, 1 Jan 2027),** as every other Training (§0 row 30): a letter in a wrong place first glides home as it stands
    there (`FIT_STEP`); then each turns over as it sets out and moves to its place, `FIT_GAP` 360 ms after the one before is in. One that only has to be turned does so where it stands. They all went at once.
  - A piece taken in the hand sets out from where it lay, as big as it was, and is under the thumb in 120 ms (`takeK`); let go where it was, it goes back down.
  - Check gets ready and rises also after Try again, when the answer is ready at once (a Venn).
  - **A bug, not a look:** in a series and an analogy a tap on a black dot marked it, unseen, as emptied, so its right place was "Not quite". A dot is a dot (`tapped()`).
- **Rests before the answer (3.260.0, the owner, 14 Dec 2026):** a right Check is told about 200 ms after the button is fully down (`CHECK_OK_WAIT` 130 ms after its own 70), for a moment's suspense, in a set and every Training; after a second miss the answer starts to show itself only after 700 ms of rest (`TR_SHOW_WAIT`; in a set `GAME_FIX_MS` 980 = the sheet's 280 + 700). With motion off, at once. 3.282.1 (the owner, 18 Dec 2026): that rest is gone (`CHECK_OK_WAIT` 0); a right answer comes as fast as a wrong one, after Check's own 100 ms.

### 12.27 The first minute: opening, Welcome, exam, first set (3.297.0, the owner, 22 Dec 2026)
One page, one job; nothing on it that does not serve that job, and what the app can decide is not asked.
- **Opening** (3.300.0, the owner; colours in §2): a small lamp, 44 px tall, stands in the middle; it goes to the left (700 ms from
  750 ms) and IOPET comes in from the left, each letter out of a blur (10 px; 520 ms each, 120 ms apart, from 1150 ms). The letters are 30 px,
  smaller than the lamp (3.300.2, the owner: the lamp's size is right, the name was too big; both were 44), and the bowl stands on the letters' line. Calm, not in a hurry, and the same at every fresh start: 2.5 s.
  Then one calm fade into the app (3.301.0, the owner): lamp and name fade into their ground (200 ms), the ground turns into the page's colour (200 ms
  from 140), the first screen comes in on it (200 ms from 260) and its quiet parts and the bottom bar last (200 ms from 420; §7, what matters
  comes first). No other colour shows on the way.
  With the phone's reduce-motion lamp and name only fade in (1 s).
- **The opening in the installed app** (3.304.2, the owner: "why does it go up and then come down, why does it look cheap?"): the phone's start screen comes
  first, black with the icon's lamp, and Chrome keeps a picture of it over the page until the page has painted, then fades it out (300 ms). So the opening
  begins with that very lamp, the same size in the same place, and stands still for 450 ms; then it gets down to 44 px in 450 ms where it stands, and goes to
  the left. **Its middle never moves up or down**, and two lamps are never seen at once. By day the page is grey from the first: that one fade turns
  black into grey, and the phone's top bar changes half-way. Android 11 and older has a smaller lamp there: the lamp has its 44 px from the first. Not ours:
  Chrome shows its picture half a top bar (20 to 24 px) higher than the start screen had it, before the page is there; the opening begins where that picture is, whatever
  Chrome's version (3.305.1, measured in two of the owner's videos).
- **Welcome** (`SCREENS.hi`): a picture; "Welcome to" and the brand in one line, the lamp and the letters as tall as the words' capitals; the brand
  stands there once. **Start is a Continue**: `.sm-dock` and `.btn-neutral`, 48 px high, 16 px from the sides, 20 px over the bottom. Every button that
  carries a page on stands there. The quiet way ("I have an account", words only) is over it, never under it.
- **Choose your exam:** only the exams that are open, the picture card first. No page of categories before it, nothing "Coming soon". A step with
  one open choice is not asked (the language of NMMS while only Hindi is open; it comes back by itself with English). The same list opens
  from the You tab.
- **The first set** opens at once: two taps from Welcome to the first question, in every course.
- **The login comes later** (`askDue`): a guest who has finished a set and opens the app on a later day sees "Save your progress": Continue with Google
  in Continue's place, "Use email instead" and "Not now" as words over it. Only on opening the app or coming back to it on a tab, never inside a question;
  again after 3 days, 3 times in all, then never. Practice is never held back. How often it was asked is kept on the phone only.
- The sign-in page after "I have an account" or signing out is the same page ("Welcome back"). This replaces the sign-in page of 3.11.0 to 3.48.0.

## The end of a set (3.264.0, the owner, 15 Dec 2026: Brilliant's end of a lesson, measured frame by frame; no character)
- The last question's button says Finish. Then one page at a time, each with one Continue (grey until its moment is over; at once with motion off):
  1. Result and XP: the title, TOTAL XP, the number grows to 1.22 and counts up in green (700 ms from 700 ms; 3.264.1, the owner), then comes back to its size with ten small four-point sparks, then turns ink.
  2. Streak, only when it grew today: a glowing orb and pastel rays (`--hl1..4`), a ring as it bursts, the flame springs in; the old count turns
     the flame's colour and gives way to the new one with "Streak started!" / "Streak extended!"; the last five days fade in, today lights last.
  3. What was won, only if anything (a Mark passed, new chapters, an achievement).
  4. Next: the next card; Start (or Next set) where Continue stood and in its look (`.btn-neutral`, 3.313.0, the owner: every button after a set alike), Practice this again a line button over it.
- 3.264.2 (the owner): Review answers is a line button over Continue on the XP page; the XP rolls up with a thin click (`sfx('tick')`).
- 3.320.0: the page's moment plays once (`S.endRan`). Come back from Review answers, it stands there finished: the title, TOTAL XP, the number in ink, Continue ready. (A bug:
  it came back empty but for its buttons.) Review tapped while the moment still plays, too.
- No other words, no instructions. The flame keeps IOPET's orange (`--primary`), XP is `--win`. Styles under `.spark-page` (by hand).

- 3.264.3 (the owner): every sound as loud as the phone allows: made tones lifted 22 dB into a limiter just under full scale (`outBus`), recorded ones through the limiter. A page cannot go over the phone's own volume.
- 3.264.4 (the owner): the keypad's keys and letter tiles do not vibrate; their tock alone.
- 3.264.12 (the owner): a key's sound is a mechanical keyboard's: the switch's click, the cap's clack, the low thock, at full loudness.
- 3.264.13 (the owner): the key's low thock a little softer (about 4 dB).
- 3.264.14 (the owner: no colour, IOPET is not Brilliant's brand): the keypad in black and white in every course and screen: grey panel, white keys (dark: dark grey keys), the box ringed in ink while typing (right stays green, a second try gold).
- 3.264.15 (the owner): a number inside Hindi text is set .88em and parted from a Hindi letter it touches by .14em (`.hn`, `hiNums`); the words are not changed.
- 3.264.16 (the owner): the XP coin rings full, not thin: B5 then E6 round bells, a warm body under the second (E5, E4).
- 3.264.17 (the owner): a little metal on the XP coin: a narrow bright ring over its second note.
- 3.264.19 (the owner): the XP coin has no noise and no metal ring (a faint hiss behind it): only its clean bells.
- 3.265.0 (the owner, 17 Dec 2026): a keypad (numbers or letters) stands 56 px over Skip (about a centimetre on a phone), not 112; the figure over it fills the room that gives: the biggest zoom, 50 to 125 %, at which the page still fits (was: only made smaller, down to 50 %).
- 3.265.1 (the owner: "the diagram a little bigger, fill the space"): over a keypad the figure stands 24 px over the answer (not 48) and may grow to 150 %; at 412 × 740 the Venn figure 198 px wide (174 in 3.265.0, 109 before).
- 3.266.0 (the owner, 17 Dec 2026): a Venn of three in red, green and blue light on a black card (§0 row 33).
- 3.274.0 also: a part lights only itself (each part has its own dim shape, so tapping a circle's own part no longer colours its overlaps); an unlit overlap takes 45 % of each lit circle around it (`.gv-t`), as light would; names smaller, near the keypad's 16 px.
- 3.275.0: an unlit overlap takes 50 % of each lit circle around it (the owner).
- 3.276.0 (the owner: the keypad slow, sound late, a wrong button tapped): a key goes down at once (no 60 ms on the way down, up stays 60 ms); its sound plays in the same tap even when the phone had put the sound to sleep; the click after a key's touch is always let go, so a button drawn anew under the finger is never tapped by it.
- 3.277.0 (the owner: "a fast press, a fast answer"): the first digit and the last Delete are typed in place too (Check alone turns ready or not), never the page drawn anew; a quick tap shows its key down for 50 ms at least; while the keypad is in sight its sound is kept awake by a tone far under hearing, so a key's tick never waits.
- 3.278.0 (the owner's pick A "Tactile" of four prototypes): a keypad key sounds as a mechanical key: a short click, a clack and a low thock, from gentle filters that never ring; each press a little different. Row 32 changed at the owner's request.
- 3.279.0 (the owner, 18 Dec 2026: "the panel's size was FINAL; how did it change?"): the Venn card over the keypad was made smaller on short screens (3.265.0's fit to the screen), so it was as wide as the keypad only on tall ones. Now the empty room gives way first, then the question's words (to 80 %), and only then the card; and its names and numbers are drawn at the keys' 16 px and 600. check.js measures it in the app at four sizes.
- 3.280.0 (the owner's picks R3 and S3 of three prototypes each, 18 Dec 2026, on Brilliant's Submit): Check comes ready with its colour at once, lies flat 220 ms, then rises in 260 ms; pressed, it stays down, turns to its edge alone, Skip steps back, and 300 ms later the answer comes. Rows 29 and 31 changed at the owner's request.
- 3.281.0 (the owner, 18 Dec 2026): a sheet's Continue sinks as Check (stays down, its edge alone in its own colour, until the next question is in). The Venn's lit parts cast one shadow together, under every part, so it falls on the card only; a lit part has no dim shape or tint under it, so the edges where lit parts meet are clean (no dark line at white's edges, none between purple and blue). Rows 31 and 33 changed at the owner's request.
- 3.282.0 (the owner's pick A, 18 Dec 2026): the waits are cut. A button no longer rests 70 ms once down; Check waits 100 ms (was 300) with a ring turning in it; Continue's sink of 3.281.0 is withdrawn, it goes on at once; a key touched on the Try again sheet is typed, not lost. Row 31 changed at the owner's request.
- 3.282.1 (the owner, 18 Dec 2026): the 130 ms rest before a right answer is removed (`CHECK_OK_WAIT` 0).
- 3.283.0 (the owner, 18 Dec 2026, from Brilliant's Submit frame by frame): Check does not move under the finger; as the finger lifts its face greys at once (the ring in place of the word) and its lip greys only as the face slides down onto it (90 ms). Row 31 changed at the owner's request.
- 3.283.1 (the owner, 18 Dec 2026): the light from above (`--btn-light`) only on a button that can be pressed; a grey (silent) Check, not ready or stepped back under its sheet, is flat.
- 3.284.0 (the owner, 18 Dec 2026: "Check is still slow"): Check comes ready as Brilliant's Submit, measured again at 30 fps: its colour 30 ms after the digit, no flat, risen in 100 ms (was 100 + 220 + 260 = 580 ms). Row 29 changed at the owner's request.
- 3.284.1 (the owner, 19 Dec 2026): a grey (silent) button's word has no shadow; the word shadow is only on a button that can be pressed (3.313.0: a faint one on the green Continue, on no other).
- 3.274.0 (the owner, 17 Dec 2026: "zero glow, a pure shadow; the purple must not bleed into the white"): the Venn's parts flat (no brighter heart) and each part's shadow neutral and thin (offset 1, blur 0.4, 30 %), no longer a blur of its own colour.
- 3.273.0 (the owner, 17 Dec 2026): the Venn refined (row 33): space-grey card with a soft grey shadow, new matte RGB colours, a thin own-colour shadow on each lit part, no circle lines, the Training's names inside their circles, light until lit, then black. The keypad key louder again (tick 0.3, thock 0.45; rendered peak 0.53, no noise).
- 3.272.0 (the owner, 17 Dec 2026: "the keypad a little louder"): the key's tick 0.07 → 0.2 and its thock 0.17 → 0.32, still pure (no noise).
- 3.271.0 (the owner, 17 Dec 2026): row 33 FINAL as of 3.270.0. A keypad key without noise ("a zing like a cracked drum; make it pure"): the two `hiss` clicks replaced by a clean 1400 Hz sine tick; the thock stays.
- 3.270.0 (the owner, 17 Dec 2026: "as big as the keypad panel, the Hindi text larger"): the Venn question card 240 → 300 wide, over a keypad as wide as the keypad; its names 11.5 → 14. qFit: a figure over a keypad is never zoomed wider than the page.
- 3.269.0 (the owner, 17 Dec 2026: "the glow looks cheap, its range too wide; corners as sharp as the keypad's; no black panel in Training, the circles 25 % bigger"): glow blur 9 → 3.5 and 75 % → 40 %; the card's corners 18 → 10; the Training drawn bare and 25 % larger, with light-page tints.
- 3.268.0 (the owner, 17 Dec 2026: "premium, not a cheap AI look"): the Venn's light softened, with a brighter heart and a glow; hairlines in place of the coloured edges; the solved card a green hairline and a soft glow, not a thick border; a question's Venn drawn by the training's own builder (§0 row 33).
- 3.267.0 (the owner, 17 Dec 2026): the Venn chapter's Training, 25 levels in three stages (8 one part, 8 several parts, 9 as in Mark 3). The question is written above; the figure is row 33's card, its seven parts dim (the part's own light at 28 %) until tapped, then lit in their own light (red + green yellow, green + blue cyan, blue + red magenta, all three white); Check, Try again (the right parts stay lit), the answer shown and the replay one part at a time, 520 ms apart, the card's edge green after the last (row 30). Each part is drawn over the one before (circles, pairs cut by a clip, the three cut by two), so a tap lands on the part seen. Every level's answer is worked out from its rule, not written by hand.
- 3.264.18 (the owner, option A): taps wait 100 ms (not 300) after one question gives way to the next, and the dock's second tap the same (`CONFIG.Q_LOCK_MS`); other screens keep 300 ms.
- 3.309.0 (the owner, 24 Dec 2026: "the border is thick and the lines inside thin, it breaks the consistency"): on a page of panels the border and the rules inside it are one 1.6 px line (§2, A1). A row's value is short (`courseBrief`: NMMS Bihar, Class 11, BSEB; Notifications On / 1 on / Off; Admin none; a long bio on one line) and in a quiet grey (`--fld-note`), one step clearer than the border. Also mended: Achievements could not be shown (the medal's gold, `IC_GOLD`, had no rim and no deep side since 3.176.0).
- 3.310.0 (the owner, 24 Dec 2026) A page of panels has two contrasts only (§0 row 46): the ›, the border and the rules came up to the value's grey. The Achievements tile on You is thin (8 px over and under the 40 px star, about 59 px tall; it was 78) and says only its name, in the middle of its height; the count stands on its own page.
- 3.311.0 (the owner's own drawings, 24 Dec 2026) Two icons of straight edges only, as Settings' hexagon (§12.13, "Sharp edges"): the Course, which is also Topics, is two fanned cards with a cut corner, the back one grey, the front one in ink, a thin empty line between them; Edit is a sharp pencil with one cut line and a square end whose corners are cut. In every place the old book (but Learning) and the old pencil stood.
- 3.312.0 (the owner, 24 Dec 2026): the marks on the cover are glass, the cover's Back grows and its arrow flies off (§0 rows 40 and 41, §7, the You tab); one tap on them, and on every Back and X, is always enough (§12.18).
- 3.312.1 (the owner, 24 Dec 2026) On a short page of panels every panel stands 24 px from the next, a card and a notice too: on Account & backup and on Notifications they touched (0 px). A notice's border on a page of panels is in the quiet grey as every panel's (§0 row 46; 3.310.0 had missed it).
- 3.313.0 (the owner, 24 Dec 2026): every button as Brilliant's Keep learning, his pick no. 4 of five. The words have no shadow, are 600 with .01em (were 700, .03em) and whole black or white on a button that stands on an edge (§0 1, 3, 25); the face is one flat colour (the light from above is gone) and every edge one soft step under its face (§0 26, 8); only the green Continue's white word has a faint even shade. One size for every button's word, 16 px, made a rule (§5): Sign out was 17, Open WhatsApp 13. A finished set's Next set and Start, a card's Continue in Learn and Training's last Continue look as every Continue (they were orange). Training's Skip is at its 75 % (it was dimmed twice, to 66 %). Nothing has moved: the face 48 px, the edge 4 px, the word in the middle.
- 3.313.0 (the owner, 24 Dec 2026: "the round has gone; bring this animation back, smoother, with 0 % lag, and Edit profile the same"): a Training's replay shows its whole round again, the patch up and the arrow once round, and only then the solution comes (§0 row 30; 3.287.0 had put the round, the fade and the panel's going down into one moment, so the round could not be seen). Settings, Edit profile and their Back set out within the tap (§0 row 40, §7), and the blur under Edit profile is drawn once while the sheet rests: the same look, no picture missed. What a tap on the replay shows is from now on measured in the browser, in every Training, not only read in the code.
- 3.314.0 (the owner, 24 Dec 2026: "100 % consistency as the eye feels it") The head of a result sheet: the word, the ?, the + and the XP on one line on every phone (they stood up to 1 px apart); the + close to its number; the report flag with sharp corners, as quiet as the X on every sheet, its right edge on Continue's (§12.13, §12.15); the Training's replay arrow with the X's 2.5 px line (it was 1.8) and no seam at its head, its size and motion as they were (§0 row 30). A Mark's number on the middle of its round the same way; with animations reduced the XP shows its whole number at once (it read "+0 XP" for a second).
- 3.315.0 (the owner, 24 Dec 2026: "take the delay off all four tabs"): the bottom bar and the page answer at the tap, in every course. Topics and Progress stand ready, unseen, and a tap only shows them; an old page is never shown (§7, "No wait at a tab"). How a page changes is the same, picture for picture. Only the subjects' row no longer slides as Topics opens far down: it is there at once. One tap on a tab is enough (§12.18): it was lost while the page still glided, right after a pull on the You tab, and when the finger slid a little.
- 3.316.0 (the owner's own drawing, 25 Dec 2026) The Home tab's icon is a true pentagon with a door cut out, solid and sharp as Settings' hexagon and Topics' cards (§12.13, "Sharp edges"). It was an outline house with round corners.
- 3.317.0 (the owner, 25 Dec 2026: "the typing was faster, how did it become slow? the sound was not this harsh; every question's keyboard 100 % the same; then lock it again"). The keypad's code had not changed since 3.278.0; the faults were in it. **Slow:** a key was held down by the phone's `:active`, 150 ms after the finger had gone; now it is home 33 ms after the lift (199 before), and a letter and the second try are typed in place as a first figure is. **Harsh:** the key's sound went over full scale and was cut at every press, with open noise up to 20 kHz; the same three layers are now soft, with 16 dB less from 2 to 5 kHz and 30 dB less above. **Uneven:** a question with . had narrower keys and one with a short word a lower pad; every question now has one pad. Rows 12 and 32 changed at the owner's request and locked again; both are from now on measured, under a finger and by ear in numbers, not only read in the code.
- 3.318.0 (the owner, 25 Dec 2026: "ours reacts with a jerk, everything wobbles at once; only what the animation is for may react"; his pick of three ways, "as Brilliant's"): how the app answers a finger and changes a page, in every course (§0 row 22, §7). A panel's face goes down over a lip that lies still, on a spring, with no light, ring or colour; a subject's page runs to its place and its tile slides under a line that stands still; a page comes in one piece over the one that goes, on a softer spring; a tab changes its colours only; and whatever jumped under a finger (rows, round buttons, words, review cards, whose neighbours were pushed 2 px) now glides. The stripes over the locks are moved, not painted: at rest Topics took about a third of a slow phone's time and takes almost none.
- 3.319.0 (the owner, 30 Dec 2026: "the DP must be hexagonal too, so that it stays consistent") The DP is Settings' hexagon in every place and every course (§12.2, the You tab): on You, on Edit profile, in the DP editor and its small samples, and as the thin line on the cover's page. The same true hexagon, flat side up, sharp corners, 4 px of the page round it on You; the lines round the font and the colour chosen are hexagons as well. What the DP does has not changed: §0 rows 35 and 42 to 45 hold. The name's room is the hexagon's foot now, and a long name with no size chosen is only as large as still stands in the dark foot (it would have been pushed up onto the face).
- 3.320.0 (the owner, 25 Dec 2026): one heading for every page and sheet, Roboto Slab 500 at 20 px, on the Back arrow's line (§3 "One heading"; the owner's pick on a demo of 18 to 24 px).
- 3.320.0 (the owner, 25 Dec 2026, two recordings): no glitch when a sheet closes. The row's grey fades with the sheet (it went in one picture after it), and every way out goes down (Back, a save and a new page cut the sheet off; §12.2).
- 3.320.0 (the owner, 25 Dec 2026: "there can be many such glitches; find them all"): the whole app looked through, picture by picture (§7, "Nothing changes in one picture"). Sheets, error lines, the "please wait" card, Help, rows of
  choices, the bottom bar, the DP editor, a set's options and buttons, the games, a paper's Submit sheet, every Training and the celebration go on from what is seen. Three bugs found on the way: a set's last page came back empty from Review answers; a black dot
  tapped once in a series or an analogy was "Not quite" in its right place; a Learning card that came after another one was gone in one picture at Continue (its way in still held it). Nothing locked in §0 has changed. What stays at once on purpose is listed in §7. New in `check.js`: "no small glitch", in both courses, with motion on and reduced.
- 3.321.0 (the owner, 30 Dec 2026, on the list of what was not alike): every sheet's buttons as the Quit sheet's, and their press as Check's (§12.2); a
  paper's end page as a set's; a message in the cover's glass, small, with short words; the panels of My Goals and of Redeem a code 24 px apart (§0 row 52)
  and low; the paper's clock on the X's line (§0 row 9: the X had moved to -6 px in 3.71.0 and the clock had not); "not answered" is "skipped" in the
  paper's boxes, so it stays inside its box at 320 px.
- 3.322.0 (the owner, 30 Dec 2026, on two pictures and a recording of Brilliant): one border in the whole app, 2 px in `--edge` (§2 "One border"; §0 rows 9, 11, 12, 22, 23, 27, 34, 46, 50). They were 1, 1.5, 1.6, 2 and 2.34 px in five greys. New in `check.js`: 2h, "one border".
- 31 Dec 2026 (the owner): the hexagon DP of 3.319.0 is FINAL (§0 row 55). The app is not changed.
- 3.323.0 (the owner, 29 to 31 Dec 2026) The keypad's key is a real keyboard's, recorded, not a drawn one. **3.317.0** was sweet but "a drum, or artificial": it took 6 ms to its top and nearly all of it lay under 800 Hz. Real keys, as loud as a phone can play them, were "very sharp", then "knock-knock" (none of them was released). Then the owner sent a recording of a key he finds sweet, to be followed in its manner and loudness, only a little heavier. Measured, that key is a tick and a tock 7 ms apart, over in 20 ms, without a way up, and far quieter than ours: 2.8 sone through a model of a phone's speaker, 3.317.0 has 5.9, the sharp ones had 10. **What made a key harsh was how loud its sharp part was, not its share.** Ours now: the same build, from our own open recording (`LICENSE-kbsim.txt`), 2.8 sone; the part under 1 kHz four times as strong, the sharp part a fifth less. Risk: in a noisy room it is quieter than before; there is room to make it louder. The owner heard three weights of it on the app's own keypad, took this one (the middle) and locked it: FINAL, 31 Dec 2026. Two thumbs in one moment are both heard, one 20 ms after the other (before, the second at half). Row 32 changed at the owner's request.
- 31 Dec 2026 (the owner): every sheet's buttons as of 3.321.0 are FINAL (§0 row 56). The app is not changed.
- 31 Dec 2026 (the owner): the glass of a message as of 3.321.0 is FINAL (§0 row 58). The app is not changed.
- 3.324.0 (the owner, 31 Dec 2026, on a picture of Brilliant beside ours: "ours has a bluish or reddish tint; as dark as theirs, exactly so") The night ground is `#141414`, Brilliant's (measured 20, 20, 20), no longer `#1C1C1C`: the page, panels, options, sheets, the bars, in every course. Neither has a tint in the code; ours was only lighter, and a phone's screen may add one to a dark grey. The borders stay `#363636` and are a little clearer (1.5 : 1, was 1.4). The day look is as it was. §0 rows 7, 22, 27 and 34 follow at the owner's request; the veil behind an open explanation, which must be the ground at 50 %, follows it.
- 3.325.0 (the owner's own drawings, 31 Dec 2026) The Progress and You tabs' icons are solid and sharp as Home and Topics (§12.13, "Sharp edges"): three bars; a head and a body whose neck follows the chin. They were thin outlines. The empty Progress page has the same three bars.
- 3.326.0 (the owner, 31 Dec 2026, on a recording of the You tab: "this going up and down between the cover image and the DP must be smoother; and the quality of both falls once they are set: it must be exactly as perfect as the original photo's, whatever happens"), in every course (§12.2, the You tab; §7). **The way:** the sheet's blur was made anew in every picture the phone showed, so it set out late and jumped. Now everything lies ready drawn and only places and opacities move; the same springs and the same look. **The photo:** it was made small two or three times and drawn larger again. Now the photo itself is kept on the phone (without the place and the time in its file), and what is seen is cut out of it once, at exactly the points of the screen. At rest the cover is no longer 2 px soft, only dim. The backup's profile picture is 512 px wide (it was 256), in the same private field, at most 60,000 letters; no new request, no new field. New in `check.js`: "the photo as sharp as it was" and "the sheet's way", in the app itself.
- 3.327.0 (the owner, 31 Dec 2026) Every text that is tapped answers the finger: it fades into the ground and comes straight back, at the speed of a keypad's key (§7, §12.6), in every course: first asked for "Choose another photo", then for all of them. They dimmed to 55 % in 120 to 200 ms, so a light tap was hardly seen. What a tap does comes as soon as before. New in `check.js`: "a text fades under the finger", which also looks for a bare text that does not.
- 31 Dec 2026 (the owner): FINAL are the fade of a tapped text (§0 row 59), the one border (row 60), the one heading (row 61) and a sheet's way out (row 62). The app is not changed.
- 3.328.0 (the owner, 1 Jan 2027: "as the rest of the app") In the mirror and water Training the letters of the answer (Skip, a second miss, the replay) go one at a time, as in every other Training (§0 row 30, §12.26); they all went at once. A Learning card's title keeps the 20 px of every heading (Tiro, as all Hindi): where the card is longer than the screen `qFit` had made it alone 16 px; the card scrolls, as before. New in `check.js`: "a mirror's letters come one at a time, a Learning card's title is a heading".
- 1 Jan 2027 (the owner): FINAL is the answer of a mirror or water level, one letter at a time (§0 row 63). The app is not changed.
- 31 Dec 2026 (the owner): the bottom bar's four icons as of 3.325.0 are FINAL (§0 row 64). The app is not changed.
- 3.329.0 (the owner, 1 Jan 2027, two lines drawn on a picture: "cut it a little here") The You tab's icon: its body is cut below on both sides at 45°, as the jaw, down to a foot as wide as the chin; it was a square block (§12.13, §0 row 64).
- 31 Dec 2026 (the owner): the cover's and the DP's sharpness, as of 3.326.0, are FINAL (§0 rows 65, 66). The app is not changed.
- 3.330.0 (the owner, 1 Jan 2027, on a screenshot of the You tab after one tap on the cover: "this blur is not right"; of two pictures he picked the clean blur that grows toward the foot), in every course (§12.2, the You tab): each thing on the sheet has one blur of its own; no sharp letters under blurred ones; the picture is blurred as little as the name beside it (2.5 px, it was 6). The way, its springs and its speed are as they were. New in `check.js`: "a clean blur" on the You tab.
- 3.331.0 (the owner, 2 Jan 2027, on a recording of a Continue) Continue and every button that is as Continue is heard as the finger comes down on it: a short, clean tick with a little bass and nothing extra; never felt (§7b), in every course. New in `check.js`: "Continue is heard".
- 2 Jan 2027 (the owner): the sound of Continue as of 3.331.0 is FINAL (§0 row 67).
- 3.332.0 (the owner, 2 Jan 2027, on a screenshot of "Picture saved." in Edit profile: its glass could not be seen; of two pictures "as clear as that, and the blur as much"), in every course (§0 row 58): A message stands on a plain page in a clearer, lighter glass (`--ms-gl`: 16 % white in the dark, 8 % ink in the light, blur 10 px), for no photo shows through it there; over pictures (Home, Topics, a chapter, the open cover, the picture pages, the DP of Edit profile scrolled under it) and over a sheet it is the cover's glass. On a page with a heading beside Back it stands 40 px down, in the free room under the heading, never on a row of the page as it opens (it lay on "Cover photo"). Its size, its fade and its 2.4 s are as they were. New in `check.js`: "a message on a plain page".
- 3.333.0 (the owner, 2 Jan 2027, on his screenshots of both bars and a recording of Brilliant's), in every course: the bottom bar by Brilliant's measure and with its motion (§12.13, "The bottom bar"). The owner's four icons are the same drawings, smaller (§0 row 64). The pill was 70 × 40 px and faded in from 60 % of its width in 200 ms; the bar was 93 px tall: every tab's page shows those 10 px more, and its foot is 8 px shorter. A tab tapped within 300 ms of the one before was lost (the lock of every page change), though the phone had been felt; now it is answered. New in `check.js`: "not by Brilliant's measure", "tabs tapped quickly".
- 3.334.0 (the owner, 2 Jan 2027, on the cover's Back beside Edit profile's), in every course (§0 row 69, §12.18): every Back and every X stands in the cover's round patch, as large, in the same place, and moves as it does. The line it stands on (marks, dots, page names) is 10 px lower for it; nothing under it moved, only the line under Course's name went 16 px down, and on a full page that stands low (Edit profile) the picture 12 px, so a message still has its free room under the name. Rows 5, 17, 58 and 68 changed with it.
- 2 Jan 2027 (the owner): this (row 69) is FINAL.
- 3.335.0 (the owner, 2 Jan 2027, his pick of five cuts side by side: "this one is right") The You tab's icon: the cut below leaves the body's sides upright for 2 and a foot of 6, as drawn (1.7 and 4.9 px in the bar); 3.329.0 left 1 and 4 (§12.13, §0 row 64).
- 3.337.0 (the owner, 2 Jan 2027, on a screenshot of a question: the patch at rest "very ugly", the size right), in every course (§0 rows 5, 13, 30, 68 and 69 changed at the owner's request): the patch behind every Back and X is gone at rest and comes with the finger, as glass (`--lg`, `--lg-r`); the ? and the Training's replay stand in the same glass. Size, place and motion as they were. `--ms-gl-on` and `--nm-gl` are no longer used and gone. The cover's three marks (row 48) and the messages (row 58) are not changed.
- 3.338.0 (the owner, 2 Jan 2027, on a recording of a right answer) A right answer sounds as in the owner's recording, louder (his pick, B), in every course (§7c): a knock and four pairs of notes that rise; the three bells over a low note are gone.
- 3.338.0 (the owner, 2 Jan 2027, on a recording of a Continue once more: "copy exactly this sound, exactly, and a little louder") The sound of Continue, in every course (§0 row 67, changed at the owner's request; §7b): the recording's whole tick, a little louder; the little bass of 3.331.0 is gone.
- 2 Jan 2027 (the owner): the sound of Continue (§0 row 67) and the sound of a right answer (§0 row 70), as of 3.338.0, are FINAL.
- 3.339.0 (the owner, 2 Jan 2027, on the glass of 3.337.0: "looks cheap and overrated; simple, clean and smooth", then "a little glass, a little liquid glass, premium", "the border seen to a limit, its edge sharp, never blurred"), in every course (§0 row 69, and with it the ? and the replay, rows 13 and 30): the glass is clear in its middle and denser towards its edge in one smooth curve, and there cut clean; no line, no sheen, no shadow (`--lg-r` is gone); it blurs only what really lies under it. Where and when it shows, its size and its motion are as they were.
- 3.340.0 (the owner, 2 Jan 2027, on a recording of Brilliant: "that smoothness, that hierarchy, according to our application; in mine everything comes with a bang"), in every course: the panel of an answer, its ? and the way to the next question move in Brilliant's order (§7c, "The panel in motion"). The button stands still where Check stood, grey, and lights when the panel has come up behind it; the XP comes last, whole. At the ? the panel glides to its other height. At Continue it goes back as it came, and the next question slides in over the one that is left; no empty page between them. Changed by it, each once the owner's choice: the lit Continue that came with the sheet (3.263.0), the XP and its coin after a second and the XP's count from +0 (3.261.0), the question's 200 ms out and the empty 150 ms after it (3.160.0). No row of §0 changed. New in `check.js`: "the panel comes and goes in its order".
- 3.341.0 (the owner, 2 Jan 2027, on a recording of Brilliant's tabs: "how smoothly each page comes as its icon is tapped: no lag, no flicker, no flinch; copy every tactic and make it fit our application"), in every course (§7, "The tabs in motion"; §12.13, "The bottom bar"; §12.18): a tab's page is made ready and drawn while the finger is down, and comes as it lifts; tabs tapped quickly wait for nothing, each page goes on from what is seen and turns round half-way, and so does the phone's Back; the open tab tapped once more runs to the top (it stood there in one picture); new data comes over the page that stands still, and what has not changed is not touched; every mark at the top is heard as the finger lifts. The fade itself, its time and its curve are as they were, and so is every page at rest, pixel for pixel.
