# Prompt: make music-partner a joy to use with a guitar in your hands

How to use it: open a new agent session in this repo and write "Read `docs/prompts/ux-overhaul.md` and do step N". One step is one session, one branch and one small PR. Step 0 was done on 2026-12-24. Its answers and figures are in this file, and each remaining step has its GitHub issues.

Claims carry their origin:

- **(measured)**: checked in this repo in December 2026, at commit `93421e2`. Measure again before you rely on it.
- **[n]**: comes from the source with that number, listed at the end.
- **(our call)**: a choice or a calculation made for this app. Change it when a test on a real device says otherwise.

---

## 1. Your mission

You are a senior product designer who also writes the code. Improve music-partner until it is the clearest, most consistent and most pleasant way to learn a song on the guitar, on an iPhone and a Samsung tablet first, then on a MacBook, without making it slower.

Judge every choice against this scene:

> Someone sits with a guitar. Both hands are busy. The phone or tablet leans on something about one metre away. They look at the screen for less than a second, then back at their fingers. They are a beginner, and a little unsure of themselves.

Five consequences follow:

1. **What matters while playing is readable at one metre.** Everything else can be small, or absent.
2. **Nothing moves unless the music moved.** A layout that shifts makes them lose their place.
3. **A mistake gets an instruction, not only a red cross.**
4. **They rarely touch the screen.** When they do, the target is big and near the bottom.
5. **The app never says "wrong" when it is not sure.** Right notes marked wrong are a recurring complaint in reviews of a leading guitar app [28].

When two rules in this document conflict, this order decides: correct and honest feedback, then readability at one metre, then stability, then speed, then beauty.

## 2. Rules of the project

`AGENTS.md` and `docs/adr/` win over this document. Read them first. The ones a design task breaks most easily:

- Audio stays on the device. Never send or store a recording on the server.
- The microphone does not tell the string. Say "right note", never "right position".
- You cannot hear. Prove an audio change against a recording and its expected notes.
- No allocation, I/O or lock in `src/audio/realtime`. Everywhere else, `const` and pure functions.
- Respect the layers: `music` and `audio` are pure TypeScript; `components/ui` knows nothing musical; modules use `components/ui`, not `@ui-sdk/react`.
- Load the `ui-sdk` skill before you add or change a component, `test-first` before a behaviour change, and `prototype` when a step asks for variants.
- UI SDK already ships `drawer`, `toast`, `meter`, `progress`, `switch`, `popover`, `number-input` and `preferences`. Use them instead of a new package or a hand-made `role=`. It is in beta, so read the docs in `node_modules/@ui-sdk/react/docs`.
- The Cloudflare free plan gives 10 ms of CPU per request: design features that run in the browser.
- The repo is public. No copyrighted song, tab or recording, even as test data.
- Check the open PRs first.
- Run `vp run ready` before every push, and `vp run e2e --project=chromium` when a screen changed.

**Ask a human before you:** add a dependency, a font or a design skill; change an ADR; loosen a check; deploy; or reopen one of the decisions below.

### Decisions taken (step 0, 2026-12-24)

| # | Question | Answer |
| --- | --- | --- |
| D1 | May we fix the contrast of the neutral theme and add the musical colours of section 5? | Yes, both. The theme stays neutral. ADR 0002 records it. |
| D2 | Add a custom font? | Yes: Atkinson Hyperlegible Next (section 5). |
| D3 | Progrès and Réglages are empty pages. | Progrès leaves the bar until step 12. Réglages stays and is filled in step 7. |
| D4 | Issue #41 puts every feature behind sign-in. Apple says "Delay sign-in for as long as possible" [9], and NN/g advises against login walls at the start [26]. | **Open.** Proposed on #41: the examples, the tuner and the dictionary stay open, and an account serves to keep one's own songs. Read the answer there before you rely on it. |
| D5 | A play-along mode, with a beat and a judgement on timing? | Later, as its own spec (section 6, last part). |
| D6 | Install outside design skills in `.agents/skills`? | No. |

## 3. Where the app stands (measured)

**Keep these. They are good:** the huge note name, "Ensuite", the 48 and 64 px touch sizes, the wake lock, saving at once, undo and redo, the warm French "tu", the sentence saying that nothing is recorded, dark mode, and a 3D guitar that loads lazily, renders only while something moves, lowers its resolution on slow frames and respects reduced motion.

**What hurts most:**

| Where | Finding |
| --- | --- |
| Practice, phone upright | The neck fills about a quarter of the height, is cut on the right at fret 7, and leaves large empty areas. Finger marks are tiny. |
| Practice, on "Jouer" | Below 640 px of width, the tempo slider disappears, so the guitar resizes (284 to 344 px at 393×660) and the camera moves at the moment the player starts. A refused microphone takes 28 to 60 px from the guitar in every window. |
| Practice, while playing | The verdict slides sideways with the width of the note, the ✓ pushes the name of the note in the strip, and the bottom buttons change width: CLS 0.054 at 393×660, 0.028 at 800×1280. |
| Practice, loading | "Jouer" waits for the 3D guitar: 5.4 to 7.5 s with 4× CPU and slow 4G. |
| Practice, wrong note | A red ✗ and the note heard, in 20 px text: unreadable at one metre, and no advice except for the octave. |
| Practice, chord | The detection only knows that strings sounded (`strummed`). The screen moves on and says nothing. |
| Practice, end of song | Nothing. The song jumps back to the start: no summary, no next step. Wrong attempts are thrown away. |
| Practice, tempo | The slider only changes "Écouter". "Jouer" waits for each note and ignores the tempo, and nothing says so. |
| Micro | A test page, not a tuner: no cents, no strings. Its buttons are 32 px high. |
| Editor, phone | About 30 controls on one screen. Three rows of identical pills mean three different things. Two red bins sit close in meaning. The neck is not shown. |
| Songs | Rows show a title and an author only. The list stretches across a tablet or a laptop. The songs of the user appear once the script runs and push the examples down: CLS 0.157, over the limit. |
| Phone on its side | A side rail takes 132 px of 852. The "Notes / Accords" switch touches the top edge. |
| 404 | An unstyled "Not Found", in English. |
| Head | Every page is titled "music-partner". No `viewport-fit`, no theme colour, no icon, no description. |
| French | No non-breaking space anywhere in `src`: « sol 7 » breaks before ». |

**Contrast** (text needs 4.5:1; control edges, focus rings and meaningful shapes need 3:1 [20][21]):

| Pair | Ratio |  |
| --- | --- | --- |
| Muted text on the muted surface, light | 4.34 | fails |
| Destructive text on its tint, light | 3.99 | fails |
| Focus ring at 50 %, light / dark | 1.54 / 1.87 | fails |
| Blue sounding string on the ebony neck | 2.44 | fails |
| Unselected pill on white | 1.09 | invisible as a control |
| White number on the blue finger mark | 6.26 | good |

**Speed**, 393×660, 4× CPU and slow 4G: LCP 2.7 s on the editor, over the limit; 1.3 to 1.5 s elsewhere. Worst interaction 192 ms, on a chord of the dictionary.

**Weight, gzipped:** first load of the songs page 150.5 kB of script; entry script 112 kB, shared UI chunk 32 kB, CSS 7.3 kB; lazy: 3D scene 152 kB, playback 12 kB, editor route 40 kB.

**Not tested:** any real iPhone, tablet or MacBook, Safari, screen readers.

## 4. Principles

### Show less, better

- One focal point and one primary button per view. Four choices or fewer at each decision [3].
- Order: what to do now, then what comes next, then the rest behind a tap.
- Build hierarchy with weight and colour before size, and with spacing before lines and boxes [1][3].
- Every element must earn its place. Remove before you restyle.

### Teach like a good teacher

- What separated the best pianists in a small study (17 players) was not practice time or the number of correct runs. It was making fewer incorrect runs. They found the exact error, slowed down just before the hard spot, and repeated that spot until it was stable [22]. So the app must **find the hard passage and offer it alone**.
- Make a hard passage easier, by changing as little of it as possible: play part of it, or slow it down [22][23].
- Feedback that says how to correct helped novices at once; feedback that only rates did not. Some feedback disturbed them while it was shown, although the gain carried over afterwards [24]. So show little while playing, and more after.
- In a small study with teachers and learners, live feedback could distract; glanceable signs and a view after playing worked better [25].
- Short sessions, a rotating focus, and one concrete achievement named at the end [23].
- Games around learning can turn people away from it. Keep them optional, and support those who cannot play every day [27]. **No guilt streak, no league, no lost hearts, no shaming notification.**

### Be honest

Three verdicts only: **right**, **wrong**, **not sure**. When in doubt, use "not sure", in a neutral colour. A meaning never rests on colour alone: always add a sign and a word [8].

### Be one app

- One control for one job (section 5), one word for one action (section 8), the same place for the same thing on every screen.
- The guitar neck is the signature of the app. Be quiet everywhere else.

### Avoid the generic AI look [1][3]

No gradient text, decorative glass, cream background with a serif, near-black with one acid colour, wall of identical cards, tiny capitals above titles, coloured bar on one side of a rounded box, emoji as icons, or confetti. When the app needs warmth, take it from the guitar: ebony, wood, nickel, bronze.

## 5. The design system

Build it in step 2, from the tokens in `src/styles.css`. Never write a raw colour, radius or duration in a module.

### Colour

Each colour has one meaning. Values are starting points (our call), with their computed contrast. Check them again in both themes.

| Token | Meaning | Light | Dark |
| --- | --- | --- | --- |
| `--primary` | The main action | unchanged | unchanged |
| `--play` | Play this now. Nothing else is blue. | `#1f45ff` (6.26 on white) | for text and lines, a lighter blue such as `oklch(0.65 0.18 255)` (6.06) |
| `--success` | Right | unchanged (5.61) | unchanged |
| `--wrong` | Wrong note. Same red as `--destructive`, separate name. | `oklch(0.53 0.22 27.3)` (5.85) | unchanged red |
| `--destructive` | Deletes something | `oklch(0.53 0.22 27.3)` (4.87 on its tint) | unchanged |
| `--muted-foreground` | Secondary text | `oklch(0.52 0 0)` (5.51 on white, 5.05 on muted) | unchanged |
| `--ring` | Focus, at full opacity | `oklch(0.55 0 0)` (4.85) | `oklch(0.65 0 0)` (6.12) |

- The 3D scene hard-codes its blue, green and grey in `markers.ts`. Give them the same source as the tokens.
- Finger marks keep `#1f45ff` in both themes: a white number on the lighter blue only reaches 3.27.
- On the neck, the discs already have a white edge. Give the sounding string and the barre one too, or a lighter blue: `oklch(0.65 0.18 255)` reaches 4.68 on ebony.
- Look at the result in greyscale and in a colour-blindness simulator. Right, wrong and next must still differ.

### Type

Atkinson Hyperlegible Next, made to keep similar letters apart, with the system font behind it. Host the file ourselves: Latin subset, weights 400 to 700, woff2, 18.6 kB (measured), with its OFL licence. Preload it, use `font-display: swap`, and match the metrics of the fallback so that nothing moves when it arrives. It has no ♯ and no ♭, like the 14 other open fonts we checked: these signs come from the device, so look at « Fa♯ » on each one.

Two scales, because there are two distances.

**In the hand:** 16 px body, 14 px for secondary text at the smallest, 20 px section titles, 24 px page titles. Inputs at 16 px or more, or Safari zooms in on focus.

**On the stand** (`text-stage-*`, for anything read while playing). A letter should cover at least 16 minutes of arc, and 20 to 22 is the usual advice [19]. At one metre this gives about (our calculation: 22 and 16 minutes, capital height 0.7 em):

| Device         | Comfortable | Smallest |
| -------------- | ----------- | -------- |
| iPhone         | 55 px       | 40 px    |
| 11-inch tablet | 49 px       | 36 px    |
| 13-inch laptop | 46 px       | 34 px    |

The note to play, the verdict and its advice, the next note and the numbers on the fingers follow this table. The song title and the measure count do not need to. Today "Ensuite" is 30 px and the verdict 20 px on a phone.

Use `tabular-nums` for every number that changes. Use `rem`, and keep every screen usable at 200 % zoom.

### Shape and space

- Spacing on a 4 px grid. Related things sit 8 px apart, groups 24 px or more.
- **A disc or a pill is a note. A block is a chord.** The song strip already speaks this language, and a finger mark is a disc. So buttons, tabs and choices become rounded rectangles (10 to 12 px), and pills are kept for notes.
- Nested corners: outer radius = inner radius + padding [4].
- Prefer rows separated by space or a thin line to a stack of cards.

### One control for one job

| Job | Control |
| --- | --- |
| The main action of the view | One `Button` in `primary`, 64 px high on the practice screen, 48 px elsewhere |
| Other actions | `outline`, then `ghost` |
| Choose 1 of 2 to 5 | `SegmentedControl`, one look. Never on two lines. |
| Choose 1 of many | A list, in a drawer on a phone |
| On or off | `Switch` |
| A value in a range | Minus, number, slider, plus |
| A short task on top of a screen | `Drawer` from the bottom on a phone, a side panel from 840 px |
| Something done that can be undone | Do it at once, then a `Toast` with "Annuler" |
| Something that cannot be undone | `AlertDialog` whose button names the action |
| A problem | A message next to its cause, with the way out |

- Every control has these states: rest, hover (mouse only), pressed, focus, disabled, busy, selected, error.
- **Targets are at least 48×48 px**, 8 px apart, everywhere. 24 px is the legal floor, not the goal [20]. Make the default `Button` size 48 px for touch, and keep small sizes out of the modules. The slider thumb must be at least 24 px, with a 48 px hit area.
- Icons come from lucide, with a visible label unless the meaning is universal (back, undo, plus, minus). An icon alone needs an `aria-label`.

### Motion

- Animate to explain a change or to answer a touch, never to decorate. Do not animate what happens dozens of times per session, nor a keyboard action [2].
- A press answers on touch down: `scale(0.97)`, 120 ms.
- 150 to 250 ms for interface changes, up to 400 ms for a drawer; leaving is faster than entering. `cubic-bezier(0.23, 1, 0.32, 1)` everywhere, `cubic-bezier(0.32, 0.72, 0, 1)` for drawers [2].
- Only `transform` and `opacity`. Replace the `transition-all` in `button.tsx` with named properties. Use transitions rather than keyframes, so a movement can be interrupted.
- With `prefers-reduced-motion`, keep a short fade and drop the movement.
- While the microphone listens, no sound and no vibration from the app: the microphone would hear them (our call).

### Every screen, every state

Design each of these before you call a screen done: empty, one item, normal, very full, loading, error, microphone refused, offline.

- Empty: say what will be here, and give one button to start.
- Loading: wait about 200 ms before showing a sign, then keep it at least 400 ms, in the final size. Name what loads ("La guitare arrive…").
- Error: what failed, then what to do. Never a dead end.
- Test with awful data: a title of 120 characters, a song of 1 note and one of 500, no song, 200 songs, storage full.

## 6. Phone, tablet, laptop

Choose the layout from the window, never from the name of the device. Follow the Android size classes [11], as tablets split their screen:

| Window | Layout |
| --- | --- |
| Width < 600 | One column. Tabs at the bottom. Drawers for side tasks. |
| Width 600 to 839 | One column, wider margins. Rail on the left. |
| Width ≥ 840 | Two panes when they help: list and detail, or neck and panel. |
| Height < 480 (phone on its side) | Never two rows of chrome. Tabs stay at the bottom, 48 px high, icon beside label. On the practice screen, text on the left and neck on the right. |

Today the rail appears from 640 px of width whatever the height. Put the height in the condition.

**The mobile floor. Do all of it in step 1** [2][5]:

- `viewport-fit=cover` with `env(safe-area-inset-*)` on the bottom bar, the action bar and both sides when the phone lies down. Without the first, the insets are always 0.
- `interactive-widget=resizes-content`, so that the keyboard does not cover the editor on Android.
- `100dvh`, never `100vh`. No height computed from another component, such as `calc(100dvh - 4rem)` in the dictionary: use flex or grid.
- `theme-color` for each theme, matching the background.
- `touch-action: manipulation` on controls; `-webkit-tap-highlight-color: transparent` only once `:active` shows something.
- `overscroll-behavior: contain` on inner scrollers. `user-select: none` on controls only.
- Hover effects only where `(hover: hover)`. Never put anything behind hover alone.
- Never block zoom.
- The 3D canvas uses `touch-none`, so a finger landing on it cannot scroll the page. Keep a way to scroll around it, and buttons for everything a gesture does.
- Main actions at the bottom, within reach of a thumb; "back" at the top left.

**Windows to check at each step:** 360×640, 393×660 (an iPhone with Safari's bars), 393×852, 852×393, 640×800 (split screen), 800×1280, 1024×640, 1280×800, 1440×900. Rotate in the middle of a song: the position, the state and the microphone must survive.

**Keyboard and pedal** [16]. Page-turner pedals mostly act as a Bluetooth keyboard. On the practice screen: Space or Enter starts and stops, arrows and Page Up/Down move to the previous or next event. No letter shortcuts. Do not steal a key from a focused control. Recent iPadOS versions block some dual-mode pedals, so a pedal is never the only way.

### If D5 is accepted: play-along, for its own spec

A count-in, a beat that is seen (a heard beat reaches the microphone unless they wear headphones), a judgement on timing with a tolerance measured on recordings, and a tempo that rises after each clean loop, as in Soundslice and Guitar Pro [29]. Latency differs on each device: `measureRoundTrip` already measures it.

## 7. The steps

Do them in order. After step 5, the order of 6 to 12 can change. If a step is too big for a small PR, split it and say so.

### Step 0. Baseline and decisions (done)

Done on 2026-12-24, at commit `93421e2`: the answers in section 2, the figures in section 3, and 324 captures kept outside the repo.

### Step 1. The shell

Do the mobile floor of section 6. Fix the navigation for low heights. Give each route its own title ("Hymne à la joie · music-partner"), a description and an icon. Write a French 404 and an error page, each with a way back to the songs. Correct the non-breaking spaces (section 8).

**Done when:** nothing hides under a notch or a home bar; the bar is one row at 852×393; each page has its title; `/nope` answers in French with a button.

### Step 2. Tokens and controls

Apply section 5 to `styles.css` and `components/ui`. Add only the UI SDK components that the next step uses. Update ADR 0002 in its own PR, as it needs the approval of the other human.

**Done when:** every pair in the contrast table passes in both themes; no target is under 48 px on any screen; no `transition-all` is left; the same choice looks the same in the dictionary and the editor.

### Step 3. Practice: readable and still

This is the heart of the app. Use the `prototype` skill with three variants on the real route, then let a human choose at one metre from a real phone:

- **A.** The neck lies flat but shows only the 4 or 5 frets needed now, and slides gently when the hand moves. `FEWEST_FRETS` is 7 today.
- **B.** On an upright phone, the neck stands up, like a chord chart: the nut at the top, the low E on the left.
- **C.** A large flat drawing (SVG), and the 3D guitar on demand.

Whichever wins:

- The layout has fixed areas: header, note and verdict, neck, strip, action bar. **None changes size between ready, opening, playing, stopped and finished.** Reserve the space of the verdict.
- The neck fills the width, with no key part cut. Finger marks carry numbers that meet the table in section 5.
- Show finger, string and fret in words under the note ("Corde 2 · case 1 · doigt 1"). Only screen readers get them today.
- Put the tempo next to "Écouter", as it only changes that. Label it ("Tempo d’écoute").
- "Jouer" is disabled until the 3D scene is ready, which can take a second. Say what it waits for, or show a flat neck at once in the same box. The flat neck also serves browsers without WebGL.
- Show progress through the song as a thin bar, with "Mesure 3 sur 16".

**Done when:** a test proves that the box of the guitar is identical before and after "Jouer" (CLS ignores what moves within 500 ms of a tap, so it cannot prove it); note, verdict and next note meet the sizes at 393×660, 852×393 and 800×1280; the CLS of a whole song is 0.

### Step 4. Practice: a verdict that teaches

| Heard | Show | Look |
| --- | --- | --- |
| Right | « Mi » and ✓ | green, on the neck and in the text |
| Wrong note | « Fa entendu. Joue Mi, un demi-ton plus bas. » | red, ✗, and the target stays lit on the neck |
| Right name, wrong octave | « Mi, mais une octave trop haut. » | red, ✗ |
| Strummed chord | « Accord entendu » | neutral, no ✓ and no ✗ |
| Nothing for a few seconds | « Je n’entends rien. Rapproche l’appareil. » | neutral, with a small input level |

- Give the distance between the notes, never a fret to move to: the app does not know which string was played.
- The verdict stays until the next sound. Never use a timer: a reviewer of another app could not read a message in time, guitar in hand [28].
- After three misses on the same event, offer « Écouter cette note » and « Passer », without ending the session. Stop listening while the app plays the note, or it hears itself.
- Once, on the first chord, explain: « Je ne reconnais pas encore les accords. Écoute si chaque corde sonne. »
- `aria-live` makes a screen reader speak on every note, and the microphone may hear it. Announce the misses and the end only, and test with VoiceOver.

**Done when:** each row has a test through `followSong` or the screen; no doubtful case is ever red.

### Step 5. Practice: the summary and the hard passage

- Keep the attempts of each event while they play: misses before the right note, and the time it took. Compute the summary in a pure, tested function that knows nothing of React.
- At the end, show **« Bilan »** in place of the neck: one true, concrete success first (« 13 notes sur 16 du premier coup »), then the hardest passage (« Mesures 5 et 6 : Sol, Fa, Mi »).
- The primary button is **« Travailler ce passage »**; then « Rejouer » and « Morceaux ». If nothing was missed, say so plainly, and make « Rejouer » the primary button.
- The passage loops 2 to 5 events around the most missed one. After 3 clean passes in a row (our call), widen it by an event on each side, then return to the song.
- Let people choose a passage by hand too: from here to there on the strip, with buttons, not only by dragging.
- Save per song, on the device: date, first-try share, misses per event. Give it a version, and drop it when the events of the song change. No audio. Keep the shape easy to sync, since #42 plans to sync progress later.
- Chords count as played, never as right. A song of chords only, like the example « Quatre accords », gets no score: say that it was played to the end, and offer to replay it.

**Done when:** a test plays a list of readings with known misses and gets the expected passage; finishing a song never throws the player back to the first note without a word.

### Step 6. Songs

- First, when there is one: **« Reprendre »** with the last song, one tap from playing.
- Each row: title, author, a small line of facts (« 16 mesures · 5 notes différentes » or « Do, Sol, Lam, Fa »), and the last first-try share. Same height for each row.
- Empty library: a sentence and two ways in, « Jouer un exemple » and « Créer un morceau ».
- From 840 px: a list on the left, and the chosen song on the right with its neck, its passages and « Jouer ». Below, limit the width to about 640 px.
- Leave room for what #42 to #45 bring: a quiet sign for "not synced yet", a "copy" label, an offline notice. One sign, one place, for all of them.

**Done when:** a returning player is on the practice screen in one tap; the page holds with no song, 200 songs and a title of 120 characters, in every window of section 6.

### Step 7. Réglages and the first minutes

- **Réglages:** names of the notes (Do Ré Mi / C D E), left-handed neck, amount of feedback while playing (« Complet » / « Discret »: only the note, with ✓ or ✗), microphone test and latency, moved from the Micro page. Later, the account and offline sections of #41 and #44.
- Do not add a theme or a text size setting: the device has them, and doubling them confuses [8].
- "Discret" matters: constant feedback can become a crutch, and one study saw learners play worse while it was shown [24].
- Sources disagree on mirroring for left-handed players [30]: keep it a choice, off by default, covering the neck, the flat drawing and the labels.
- **First use:** no tour, no carousel. The first screen offers one example, and the first task is one open string. Aim for a first right note within a minute. Tips appear where they help, once.
- **Microphone:** ask when they press « Jouer », never on load [13]. Before the browser asks, show one sentence and one button: « Le micro sert à reconnaître tes notes. Rien n’est enregistré ni envoyé. » and « Continuer ». Do not write « Autoriser »: Apple keeps this word for the system window [7]. Google Meet gained 14 % of accepted requests by explaining first [12].
- **Refused:** say how to allow it again on this browser, and keep « Écouter » and the neck usable. Chrome 151 has a `<usermedia>` element that helps people come back from a refusal [14]: an optional extra, with `getUserMedia` behind it.
- An app added to the iPhone's home screen may ask for the microphone at every launch (open WebKit bug [15]). Never read a new request as a refusal.

**Done when:** changing the note names changes them on every screen; a mirrored neck is right in the drawing and in the words; nothing asks for the microphone before a tap; a refusal leaves a way forward.

### Step 8. Accordeur

Replace the Micro page with a real tuner, and rename the tab « Accordeur ».

- The six strings of the tuning, by name. The app finds the nearest one; a tap locks it.
- The name of the string at stage size, a needle or a band, the cents, and words: « Trop bas : tends la corde ». Then « Juste », with ✓. Position, word and colour say the same thing.
- `Reading.frequency` already gives hertz, so cents need no new detection. Smooth the display without hiding a real change, and prove the accuracy on recordings.
- Say « corde La » as the nearest target, not as the string that was played.
- From the practice screen, a discreet link: « Ta guitare est accordée ? ».

**Done when:** a test on recordings gives the error in cents for each string; the direction is clear in greyscale and at one metre; the latency test still works in Réglages.

### Step 9. Editor

- **Phone:** the neck and the strip stay on top. Below, one panel at a time in a bottom drawer: **Ajouter**, **Modifier**, **Morceau** (title, tempo, delete).
- Adding: choose the way first (notes, chords, dictate, guitar, file) in a list with one line of explanation each, then show only its controls. Remember the last one.
- Show durations as note signs with their name for screen readers, on one row. « Pointée » is a switch, not a sixth choice.
- Tapping the neck adds that note: it is the most natural keyboard here.
- Only one red bin on screen. Deleting a note is undone with « Annuler »; deleting a song keeps its dialog.
- **From 840 px:** strip and neck on the left, panel on the right, always visible.
- Keep undo, redo, « Écouter » and « Jouer » in one bar that never moves.

**Done when:** at 393×660, adding five notes, changing a duration and undoing needs no scrolling.

### Step 10. Dictionary

- Keep the neck in view while the list scrolls. On a phone, the name of the chosen note sits in its own row, not over the guitar.
- Chords are grouped by quality today (« Majeurs », « Mineurs »…). Put a « Faciles » group first for beginners, and offer « Jouer ce morceau » when an example uses the chord.
- The address holds the chosen note or chord, so a link opens it and "back" works.

**Done when:** opening a copied link shows the same chord; the neck stays in view at 393×660 and 852×393.

### Step 11. Hands free

Keyboard and pedal as in section 6; in a passage, the next pass starts alone after a breath of about a second. Voice control is out: it fights with the guitar for the microphone.

**Done when:** a browser test plays, moves and stops with the keyboard alone, and a passage repeats three times without a touch. Name the pedal that was tried, or say that none was.

### Step 12. Progrès

Bring the tab back with real content from step 5, computed on the device: « À retravailler » (three passages at most, one tap to start), then the first-try share of each song over time, then the minutes played in the last weeks. No streak. After a pause, welcome them with something easy they already know. Load the `dataviz` skill, if you have it, before you draw a chart.

**Done when:** the page is useful after one song, says something kind and true with no data, and opens a passage in one tap.

### Step 13. Installation

A manifest, icons and a start page, together with #44, which owns the service worker. Offer installation after a finished song, once, never on arrival. Name the limit on the iPhone (step 7).

**Done when:** a human has installed it on an iPhone and on a Samsung tablet, and played a song from there.

## 8. Words

The interface speaks French, says "tu", and uses short sentences and active verbs.

| Say     | For                         | Not                 |
| ------- | --------------------------- | ------------------- |
| Jouer   | the app listens to me       | Démarrer, Pratiquer |
| Écouter | the app plays               | Lecture             |
| Arrêter | stops either                | Stop, Pause         |
| Passage | a part of a song to work on | Section, Boucle     |
| Bilan   | what happens at the end     | Résultats, Score    |
| Morceau | a song                      | Chanson, Titre      |

- A button says what will happen, with a verb. An error says what to do next. No blame, no "Oups", no exclamation mark for a routine success.
- Praise what is true and precise: « Le passage tient depuis trois fois », not « Bravo, incroyable ! ».
- Typography: a non-breaking space (U+00A0) before `:` and inside « »; a narrow one (U+202F) before `;`, `!` and `?` [18]; `’` for the apostrophe; `…` as one character. The French examples in this file use plain spaces: apply the rule when you copy them. Check that U+202F shows well in the system font of each device; otherwise use U+00A0. Type them as `{"\u00A0"}` or through one small helper, as they are invisible in a review.
- Format numbers and dates with `Intl` in `fr`.
- Text for screen readers follows the same rules: « Corde 2, case 1, doigt 1 ».

## 9. Sound on the devices

- « Écouter » can be silent on an iPhone whose mute switch is on. `navigator.audioSession.type = "playback"` is meant to fix it, and `"play-and-record"` suits the moments when the microphone is open [17]. Reports from developers disagree on the effect, notably on the volume after the microphone closes. Detect the feature, try it on a real iPhone, and keep only what helps.
- On an interruption (call, alarm, headphones unplugged, tab hidden): stop, keep the place, and say how to resume.
- Bluetooth headphones may replace the microphone with their own, far from the guitar. Show the name of the microphone in the test, and suggest the one of the device.
- Never play a sound of the interface while listening. Release the microphone as soon as they stop.

## 10. Accessibility

Aim for WCAG 2.2 AA. Beyond contrast and targets:

- Everything works with a keyboard, with a visible focus that no bar covers.
- One `h1` per page, landmarks, a link to skip the navigation.
- The neck has an equivalent in words. Drawings that repeat the text are hidden from screen readers.
- Usable at 200 % text and at 320 px of width without scrolling sideways, except the strip.
- What is heard can also be seen, and what is seen in colour can be read.
- Dragging always has a button that does the same [20].

## 11. Speed

| Measure | Limit |
| --- | --- |
| LCP / INP / CLS, at the 75th percentile [10] | 2.5 s / 200 ms / 0.1 |
| CLS on the practice screen | 0 |
| First load of the songs page, gzipped | 150 kB of script. The baseline is 150.5, so an addition needs a removal, or a reason in the PR. |
| three.js | Never in the first load |
| Main thread while the microphone listens | No task over 50 ms |

- Test with 4× CPU and slow 4G throttling, then on a real phone in low power mode. A fast laptop hides the problems.
- React must not render on every reading: about 200 arrive each second. It renders when a verdict or an event changes. Write a needle or a level meter through a ref, once per frame.
- With 500 events, profile the strip before you optimise it. `content-visibility` comes before a virtual list.
- Reserve the size of whatever arrives late. Preload the practice route when a finger touches a song, not before.
- Import icons and UI SDK parts one by one. Prefer CSS to a motion library.

## 12. How to work

1. Read the step, the files it touches, `AGENTS.md` and the skills it names. Check the open PRs.
2. Look at the real screen in three windows, in both themes. Write down what a beginner would miss.
3. Say in two sentences what you will change, and what you will leave out.
4. For a new layout, draw two or three really different versions before you polish one.
5. Build with the tokens and the controls of section 5. If you need something new, add it there once.
6. Look again: captures before and after, with awful data, keyboard only, reduced motion, 200 % zoom.
7. Remove one thing.

**A PR is done when:**

- [ ] The "Done when" of the step is met, with a proof for each line.
- [ ] `vp run ready` and the browser tests pass, on Chromium and WebKit.
- [ ] Captures at 393×660, 852×393, 800×1280 and 1280×800, light and dark.
- [ ] No raw colour, radius or duration in a module; no second control for the same job.
- [ ] The size of the build before and after.
- [ ] A list of what was **not** tested. An emulator does not show safe areas, Safari's bars, the keyboard, the mute switch or a real microphone.

**Ask the human to check on the real devices,** guitar in hand, at one metre: Can I read the note, the verdict and what comes next without leaning? Did anything move when I pressed « Jouer »? Do I know what to do after a mistake? Was a right note ever called wrong? Could I go on without touching the screen?

## 13. Never

- Red, or a ✗, for something the detection does not know.
- « Bonne position », « bonne corde » or « bon accord ».
- A layout that changes when the state changes.
- A message that disappears while both hands are busy.
- A target under 48 px, or an action behind a hover or a swipe alone.
- A permission asked on load, or a signup before the first note without a human's decision.
- A new package for what CSS or UI SDK already does.
- Several steps in one PR, or a redesign of a screen nobody asked for.
- "Tested on iPhone" when it was an emulator.

---

## Sources

1. Anthropic, `frontend-design` skill: <https://github.com/anthropics/skills>
2. Emil Kowalski, design engineering skills (`emil-design-eng`, `mobile-native`, `break-ui`, `fix-layout-shift`, `animation-performance`): <https://github.com/emilkowalski/skills>
3. Impeccable, design skill and critique rubric: <https://github.com/pbakaus/impeccable>
4. Jakub Krehel, `make-interfaces-feel-better`: <https://github.com/jakubkrehel/make-interfaces-feel-better>
5. Vercel, Web Interface Guidelines: <https://github.com/vercel-labs/web-interface-guidelines>
6. Also read: <https://github.com/raphaelsalaja/userinterface-wiki> and <https://github.com/Dammyjay93/interface-design>
7. Apple HIG, Privacy, on the screen before a permission: <https://developer.apple.com/design/human-interface-guidelines/privacy>
8. Apple HIG, Accessibility and Settings: <https://developer.apple.com/design/human-interface-guidelines/accessibility>, <https://developer.apple.com/design/human-interface-guidelines/settings>
9. Apple HIG, Managing accounts: <https://developer.apple.com/design/human-interface-guidelines/managing-accounts>
10. web.dev, Web Vitals and INP: <https://web.dev/articles/vitals>, <https://web.dev/articles/inp>
11. Android, window size classes and adaptive navigation: <https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes>, <https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation>
12. Google Meet, permission study: <https://web.dev/case-studies/google-meet-permissions-best-practices>
13. web.dev, permission best practices: <https://web.dev/articles/permissions-best-practices>
14. Chrome, the `<usermedia>` element: <https://developer.chrome.com/blog/usermedia-html-element>
15. WebKit bug 327237: <https://bugs.webkit.org/show_bug.cgi?id=327237>
16. WebKit bug 301563, pedals on iPadOS: <https://bugs.webkit.org/show_bug.cgi?id=301563>
17. W3C Audio Session, and the reports in WebKit bug 218012: <https://github.com/w3c/audio-session>, <https://bugs.webkit.org/show_bug.cgi?id=218012>
18. French spacing, as listed by Debian and the OQLF. Québec differs from France before `;`, `!` and `?`: <https://www.debian.org/international/french/typographie>, <https://vitrinelinguistique.oqlf.gouv.qc.ca/22039/la-typographie/espacement/espacement-avant-et-apres-les-signes-de-ponctuation-et-les-symboles>
19. Letter size and visual angle. The style guide gives the minimum of 16: <https://arxiv.org/pdf/2312.12579>. The advice of 20 to 22 comes from a search extract whose source we could not open, so test it at one metre.
20. WCAG 2.2, target size and dragging: <https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html>, <https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html>
21. WCAG 2.2, non-text contrast: <https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html>
22. Duke, Simmons and Cash, 2009, "It's Not How Much; It's How", with a summary: <https://doi.org/10.1177/0022429408328851>, <https://bulletproofmusician.com/8-things-top-practicers-do-differently/>
23. University of Texas, tips for effective practice: <https://cml.music.utexas.edu/online-resources/intelligent-music-practice/10-tips-for-effective-practice>
24. Blanco and others, 2021, feedback for 50 violin novices: <https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.648479/full>. On feedback in motor learning, see also Sigrist and others, 2013 (abstract only): <https://doi.org/10.3758/s13423-012-0333-8>
25. Feedback while practising music, 13 participants: <https://arxiv.org/html/2601.16708v1>
26. NN/g, login walls: <https://www.nngroup.com/articles/login-walls/>
27. Misuse of gamification in a language app: <https://ar5iv.labs.arxiv.org/html/2203.16175>
28. App Store reviews of Yousician, opinions of individuals: <https://apps.apple.com/gb/app/yousician-your-personal-music-teacher/id959883039>
29. Speed training: <https://soundslice.com/help/en/player/basic/286/speed-training>, <https://www.guitar-pro.com/docs/gp8/audio/playback/speed>
30. Left-handed diagrams, two opposite opinions: <https://leftyfretz.com/free-left-handed-guitar-chord-diagram-chart/>, <https://community.justinguitar.com/t/left-handed-chord-boxes/87308>
