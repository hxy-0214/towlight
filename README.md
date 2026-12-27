# TOWLIGHT

A two-player rescue game for a shared screen. Move two boats under a drifting life ring, then pull away from each other to lift the passenger. Rescue at least eight people in a 45-second watch. Sixteen rings cross each route.

[**Play TOWLIGHT**](https://hxy-0214.github.io/towlight/) · [Download the offline HTML](https://github.com/hxy-0214/towlight/raw/refs/heads/main/docs/index.html) · [Design and tests](ENGINEERING.md)

[![Two rescue boats spanning a net in a moonlit harbor](docs/cover.png)](https://hxy-0214.github.io/towlight/)

## Play

Open the [browser version](https://hxy-0214.github.io/towlight/) or save `docs/index.html` and open that file locally in a current desktop browser. The game is self-contained. Audio starts on input. An English or Chinese interface is chosen from the browser language. Press **L** to switch.

| Action | Controls |
| --- | --- |
| Start or play again | Space, Enter or the large button. From the title, a steering input from each player also starts the game. |
| Gold boat | A moves left, D moves right. |
| Teal boat | Left and Right arrows. J and K are alternatives. |
| Lift a ring | When **PULL APART** appears, tap A and Right Arrow together. Release each control before the next lift. |
| Screen controls | Press the arrows or letters on either side. Two people on one touch device need multi-touch. |
| Pause and resume | P or the pause button. The pause screen includes a reduced motion setting. |
| Sound and full screen | M and F. The browser can decline a full screen request. |
| Learn | Press H at the title, then choose the demo. The demo supplies the inputs, shows a separate result and cannot set records. |
| Replay | R or Watch replay on a regular result screen. New route cycles through Portside, Reef Run and Night Tide. |

A single player can operate both sets of controls. The game checks two fresh inputs, never who made them. The first ring comes down the middle. Keep both hulls away from rocks. A strike slows the crew for half a second and ends the streak. Quick clean rescues add 30 points to the base 100. Each additional rescue in a streak adds 10 more, up to a 50-point streak bonus per rescue.

The game stores language, motion, sound and the best score on each route in browser storage when available. It keeps the latest input replay in memory. Losing focus during a round pauses play. The game uses no accounts, analytics, camera or microphone. Once loaded it makes no network requests.

## Build from source

Rebuilding is optional. The supplied HTML file is ready to play. The build produces the same self-contained game as `docs/index.html`. The build uses Python 3.11 or newer with its standard library, JDK 21, and the Kotlin 2.1.21 compiler distribution including `kotlin-stdlib-js.klib`. The tests use Node.js with no third-party packages. This build was checked with Python 3.13, the runtime and Kotlin compiler in IntelliJ IDEA Community 2025.2.6.6, and Node.js 26.

Set `JAVA_HOME` to the Java runtime directory and `KOTLIN_HOME` to the directory containing `lib/kotlin-compiler.jar` and `lib/kotlin-stdlib-js.klib`. For a compatible local IDEA distribution these directories may be `jbr` and `plugins/Kotlin/kotlinc` under its installation prefix.

```sh
python -B build.py
node test/exports.cjs
node test/simulation.cjs
node test/tactics.cjs
node test/timing.cjs
```

Run these commands in the directory with `build.py`. Open `dist/Towlight.html` after compilation. Use `python -B build.py --ui-only` to rebuild the web layer if a matching `dist/web/towlight.js` has already been compiled. The build script makes no network requests.

## Implementation

* `engine/Watch.kt` advances the boats, moving life rings and reefs, tests net contact and evaluates the two pull signals. Each route has a fixed schedule.
* `web/session.js` runs the fixed 60 Hz clock, countdown, pauses and replay. A round uses 2,700 input bytes plus the route number. A replay reconstructs the world from those inputs.
* `web/harbor.js` draws the sea, vessels, sky lights, passengers, ropes, scenery and menus with Canvas 2D. `web/mark.svg` supplies the title emblem.
* `web/controls.js` reads the keyboard and pointer controls. `web/sound.js` mixes locally embedded effects.
* `test/` checks all three routes, the JavaScript boundary, idle and held controls, scoring, timing thresholds, replay and pause.
* [Technical notes](ENGINEERING.md) describe the rule checks and the use of IntelliJ IDEA.

## Materials

The original game code, documentation, illustration and sound assets are available under the [MIT License](LICENSE). The fonts and Kotlin runtime retain their respective licenses.

AI tools helped develop the mechanics and generated the implementation, artwork, tests and draft copy. See [the workflow case study](AI_SHOWCASE.md). Sound generated the original water and mechanical effects for this project. The game contains no music. Barlow and Barlow Condensed are by the Barlow Project Authors. IBM Plex Mono is by IBM. The bundled fonts retain the SIL Open Font License. The Kotlin runtime code retains its applicable notices. See `licenses/` and the in-game credits for the included texts.
