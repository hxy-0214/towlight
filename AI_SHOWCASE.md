# What happens if one player never pulls?

TOWLIGHT gives two players 45 seconds to rescue eight people. The early design rewarded a ring landing in the net. An AI review raised a practical objection. If one person stayed at the controls and the other walked away, the team could still score.

The revised rule makes contact the start of a rescue. Each side has to tap its outward key within 0.6 seconds of the other. That sounds simple until a pair lands on the boundary. With the engine running at 60 steps per second, taps at steps 8 and 44 after the catch should work. Steps 8 and 45 should fail. Both cases became regression tests.

AI tools generated the implementation, artwork, effects and tests. IntelliJ IDEA Community formatted and inspected the Kotlin module. The inspection flagged 13 declarations as unused inside Kotlin. The report exporter also warned about missing inspection descriptions. A separate check now exercises all 13 declarations in JavaScript against the output of the Kotlin/JS compiler bundled with the IDE.

On three routes, holding any constant combination of keys scored zero. Tapping both outward keys in place every 2 to 48 steps peaked at five, seven and five rescues. The next question is how quickly two strangers learn to pull together. That requires a human playtest.
