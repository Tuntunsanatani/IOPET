# IOPET: rules for every chat and every person working here

## FINAL: what the owner has locked (read this first)
- The owner tests a change and writes **FINAL**. From then on it is part of IOPET's identity, for life:
  - never change it, not even as a side effect of another change, unless the owner asks for exactly that change;
  - if it has changed by mistake, put it back exactly as it was locked.
- The list of FINAL things is `DESIGN.md` §0. CI (`.github/scripts/check.js`, step 2d) checks every entry on each pull request.
- To change a FINAL thing (only on the owner's request): change the app, `DESIGN.md` §0 and the FINAL list in `check.js`
  together, and say so in the pull request.
- When the owner writes FINAL for something, set its status in §0 and in `check.js` to "FINAL (date)".

## Now: bugs before anything new (the owner, 18 Nov 2026)
- The owner's words: an app with 10 features that work flawlessly is great; one with 100 that do not is worthless.
- No new features and no new looks until the owner says so. Fix only the bugs the owner finds, one by one, until the app works
  flawlessly.
- A fix is finished only when it works in every state of its screen:
  - light and dark;
  - with motion on and off (the app's Reduce animations, and the phone's reduce-motion);
  - from 320 to 412 px wide.
  Find and fix the same flaw everywhere else in the app.
- A fix is finished only when it reaches the phone: raise the version in index.html and sw.js. The app takes a new version in
  by itself (3.33.4). When the owner reports a bug that is already fixed, first check which version the phone is running
  (shown at the bottom of the You tab).

## One rule, every course (the owner, 5 Dec 2026)
- A feature is built once and works the same in every course: the same look, the same motion, the same conditions. A rule or fix
  made for one course (NMMS) is made for all (NEET and every one added later), and only the content (names, pictures, words) differs.
- Where two pages do the same job (the Topics panels of a course with Marks, and of one without), they must share one builder, or
  the fix goes into both. Before a change is finished, open it in every course, not only the one you started from.
- Language is the one allowed difference: Hindi text may be handled apart from English (its own weight, size, spacing).
- `.github/scripts/check.js` ("every course alike") opens each course as a guest and measures the same things in both, with motion
  on and off; a new course goes into COURSES there. Add a line there for every new feature that appears in more than one course.

## The identity is followed strictly
- `DESIGN.md` is the source of truth for how IOPET looks, reads and moves. Follow it as rules in every update.
- Add nothing new to the look on your own (colours, type, buttons, motion, icons, words). An update does what was asked
  and nothing more. A change to one of these rules needs the owner's request.

## Work
- One file, `index.html`, plain ES5 (old phones). Its `CONFIG.VERSION` and `VERSION` in `sw.js` change together.
- Before a pull request: `node .github/scripts/check.js` (ES5, versions, games, FINAL, design system, the app in a browser).
- Questions and packs are the content chat's work; the UI chat does not change question content.
