# Why the net needs two fresh pulls

The first version of the idea gave a team a point when the ring touched the net. That would have let someone stand still and let a partner do all the work. In TOWLIGHT, the net can hold a ring without awarding a point. A rescue needs a fresh outward input on each side.

The rule runs in `Watch.step` and `rescue`. The input mask has one bit per direction. A fresh outward edge produces a short-lived signal on that side. The signals can be as far as 36 ticks apart. A pull up to 12 ticks before contact can count if it is still fresh. The ring must stay in the net for at least 5 ticks. A missed pull loses the ring after 108 ticks or at the end of the round. The last few rings leave less time to react. All times refer to 60 ticks per second. The countdown is separate.

## Working with IntelliJ IDEA

The game rules are a Kotlin/JS module. IntelliJ IDEA Community 2025.2.6.6 formatted the Kotlin file with its command-line formatter. The formatted file is the one used for the build. The project's command-line inspection was checked against a separate, deliberately faulty sample with an unused import and a redundant condition. The real inspection flagged 13 declarations as unused within the Kotlin scope. These form part of the JavaScript interface, including the exported class and the geometry read by the renderer. The implementation retains them. The inspection log also reported missing inspection descriptions during export. The diagnostic report is incomplete.

The bundled Kotlin/JS 2.1.21 compiler builds an intermediate Kotlin library, generates plain JavaScript and removes unused code. The tests execute this generated artifact. A separate boundary test instantiates the class, reads all of the flagged properties and methods, advances one tick and checks the emitted objects for each route.

## Reproducible checks

| Check | Observation |
| --- | --- |
| Three routes, scripted steering and paired pulls | Each run completed 2,700 ticks with 16 saves, 0 misses and 2,730 points. A slower input pattern also saved 16, with 2,250 points. |
| Constant controls | None of the 16 constant four-bit masks earned a point on any route. Tested one-sided patterns also scored 0. |
| Tapping both outward keys in place | Tested every integer period from 2 through 48 ticks. Best results on the three routes were 5, 7 and 5 rescues. These tests cover the listed patterns only. |
| Pull window | On the first catch, taps at offsets 8 and 44 ticks scored. Offsets 8 and 45 failed. |
| Input replay | The same recorded route and inputs replayed at simulated 20, 60 and 144 Hz produced identical final positions, counts and scores. |
| Pausing | A simulated 2.5 second gap stopped the clock at tick 202. The control demo ended on a separate result screen, with no change to the record store. |
| Browser check | A first rescue scored 130 points via keystrokes and in a second run via on-screen buttons on a 390 × 844 browser viewport. A replay reproduced the rescue and returned to the previous result. |

The checks use a desktop browser, test code and simulated input. A narrow browser viewport does not exercise real multi-touch hardware. No pair of human players has completed a playtest. Useful next observations are how long the first unaided rescue takes and whether both people understand the release-and-pull gesture.
