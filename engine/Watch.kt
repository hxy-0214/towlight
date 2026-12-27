@file:OptIn(ExperimentalJsExport::class)

import kotlin.math.abs
import kotlin.math.sin

// All game geometry is in 1600 × 900 design units. One simulation tick is 1/60 s.
// Courses are fixed, not generated in response to misses. The first call is central.
private const val RATE = 60
private const val DURATION = RATE * 45
private const val PORT_OUT = 1
private const val PORT_IN = 2
private const val STARBOARD_IN = 4
private const val STARBOARD_OUT = 8
private const val HELM = 610.0
private const val LEFT = 158.0
private const val RIGHT = 1442.0
private const val REACH = 108
private const val SIGNAL = 36
private const val EARLY = 12
private const val LIMIT = 548.0
private const val REST = 414.0
private const val FIRST_AID = 8

private val arrivals = intArrayOf(
    192, 384, 573, 759, 942, 1119, 1290, 1458,
    1620, 1776, 1926, 2073, 2217, 2358, 2496, 2628
)

// The middle of each lane at the instant a buoy reaches the net.
private val lanes = arrayOf(
    intArrayOf(800, 492, 820, 1119, 966, 490, 431, 784, 1114, 1170, 749, 478, 750, 1123, 1184, 812),
    intArrayOf(800, 1114, 825, 484, 642, 1102, 1161, 816, 500, 457, 790, 1128, 858, 479, 439, 836),
    intArrayOf(800, 492, 731, 1110, 1150, 786, 461, 701, 1112, 1142, 835, 499, 462, 810, 1112, 710)
)

// Reef bits at each buoy. A hull striking a reef pauses net pickup briefly.
// The floating bridge between hulls can pass over a rock.
private val rocks = intArrayOf(0, 0, 1, 2, 1, 2, 2, 3, 1, 2, 2, 1, 3, 1, 2, 3)

private class Drift(
    val wave: Int,
    val lane: Double,
    val time: Int,
    val speed: Double,
    val kind: Int, // 0 lifebuoy, 1 small reef, 2 large reef
    val amplitude: Double,
) {
    var state = 0 // 0 incoming, 1 held, 2 hoisted, 3 missed, 4 struck
    var x = lane
    var y = -2400.0

    fun update(tick: Int) {
        val elapsed = tick - time
        y = HELM + speed * elapsed
        if (y < -260 || y > 1160) return
        x = lane + amplitude * sin(elapsed * 0.021)
    }
}

private fun courseObjects(course: Int): Array<Drift> {
    val items = mutableListOf<Drift>()
    val positions = lanes[course]
    for (i in positions.indices) {
        val x = positions[i].toDouble()
        val speed = 4.02 + i * 0.125
        val sway = if (i == 0) 0.0 else (if ((i + course) % 2 == 0) 1 else -1) * (22.0 + i * 1.45)
        items.add(Drift(i, x, arrivals[i], speed, 0, sway))
        for (side in 0..1) {
            val bit = 1 shl side
            if (rocks[i] and bit == 0) continue
            val sign = if (side == 0) -1 else 1
            val distance = if (i < 7) 409.0 else if (i < 12) 371.0 else 341.0
            val place = x + sign * distance
            if (place in 96.0..1504.0) {
                val type = 1 + ((i + side) % 2)
                items.add(Drift(i, place, arrivals[i] + 5, speed, type, 0.0))
            }
        }
    }
    return items.toTypedArray()
}

/**
 * Deterministic game state. step uses a four-bit action mask, never a key code.
 * Bits in ascending order correspond to A, D, left arrow and right arrow.
 * The presentation reads the same geometry that is used by collision checks.
 */
@JsExport
class Watch(route: Int) {
    val course = ((route % lanes.size) + lanes.size) % lanes.size
    private val objects = courseObjects(course)
    val count = objects.size
    val target = FIRST_AID
    val total = arrivals.size
    val length = DURATION
    var tick = 0
        private set
    var port = 800.0 - REST / 2.0
        private set
    var starboard = 800.0 + REST / 2.0
        private set
    var pv = 0.0
        private set
    var sv = 0.0
        private set
    var saved = 0
        private set
    var missed = 0
        private set
    var strikes = 0
        private set
    var score = 0
        private set
    var chain = 0
        private set
    var bestChain = 0
        private set
    var quick = 0
        private set
    var caught = -1
        private set
    var caughtAt = -1000
        private set
    var caughtX = 0.5
        private set
    var hitAt = -1000
        private set
    var hitSide = 0
        private set
    var awardAt = -1000
        private set
    var bonus = 0
        private set
    var lossAt = -1000
        private set
    var lastId = -1
        private set
    var fresh = 0
        private set
    var previous = 0
        private set
    var event = 0
        private set
    var portPull = -1000
        private set
    var starPull = -1000
        private set

    val heldFor: Int get() = if (caught < 0) 0 else tick - caughtAt
    val holdLimit: Int get() = REACH
    val disabled: Boolean get() = tick - hitAt < 30
    val done: Boolean get() = tick >= length
    val gap: Double get() = starboard - port
    val sag: Double
        get() {
            val base = 11.0 + (LIMIT - gap) * 0.122
            val load = if (caught < 0) 0.0 else 26.0 * (1.0 - 0.35 * freshCount())
            return base + load
        }

    fun objectX(i: Int) = objects[i].x
    fun objectY(i: Int) = objects[i].y
    fun objectState(i: Int) = objects[i].state
    fun objectType(i: Int) = objects[i].kind
    fun waveIndex(i: Int) = objects[i].wave
    fun waveTime(i: Int) = objects[i].time
    fun channelX(i: Int) = lanes[course][i]
    fun reachAt(u: Double) = HELM + 4.0 * u * (1.0 - u) * sag

    private fun freshCount() = (fresh and 1) + ((fresh shr 1) and 1)

    private fun travel(a: Int, b: Int) {
        // Ease into motor speed and retain a little momentum when a key is released.
        // A damped link restores a comfortable width without moving the midpoint.
        val spring = ((gap - REST) * 0.013).coerceIn(-3.1, 3.1)
        val speed = if (disabled) 4.4 else 7.9
        pv += (a * speed + spring - pv) * if (a == 0) 0.285 else 0.208
        sv += (b * speed - spring - sv) * if (b == 0) 0.285 else 0.208
        val x = (port + pv).coerceIn(LEFT, RIGHT)
        val y = (starboard + sv).coerceIn(LEFT, RIGHT)
        val w = (y - x).coerceIn(184.0, LIMIT)
        val center = ((x + y) / 2.0).coerceIn(LEFT + w / 2.0, RIGHT - w / 2.0)
        val nextPort = center - w / 2.0
        val nextStar = center + w / 2.0
        pv = nextPort - port
        sv = nextStar - starboard
        port = nextPort
        starboard = nextStar
    }

    private fun lose(i: Int) {
        objects[i].state = 3
        lastId = i
        lossAt = tick
        missed++
        chain = 0
        event = event or 8
        if (i == caught) {
            caught = -1
            fresh = 0
        }
    }

    private fun hitRock(rock: Drift) {
        if (rock.state != 0 || disabled || abs(rock.y - HELM) > 102) return
        // Inner ellipses leave the pale line of foam outside the collision.
        val rad = if (rock.kind == 1) 43.0 else 55.0
        val dy = (rock.y - HELM) / (rad * 0.71 + 49.0)
        val xp = (rock.x - port) / (rad + 29.0)
        val xs = (rock.x - starboard) / (rad + 29.0)
        if (xp * xp + dy * dy < 1.0 || xs * xs + dy * dy < 1.0) {
            rock.state = 4
            hitSide = if (abs(xp) < abs(xs)) 1 else 2
            if (hitSide == 1) pv = -xp * 7.0 else sv = -xs * 7.0
            hitAt = tick
            strikes++
            chain = 0
            event = event or 4
        }
    }

    private fun catchOrPass(i: Int, buoy: Drift) {
        if (buoy.state != 0 || buoy.y < HELM - 38.0) return
        val u = (buoy.x - port) / gap
        if (!disabled && caught < 0 && buoy.x in (port + 23.0)..(starboard - 23.0) &&
            abs(buoy.y - reachAt(u)) <= 30.0
        ) {
            buoy.state = 1
            caught = i
            caughtX = u
            caughtAt = tick
            lastId = i
            event = event or 1
        } else if (buoy.y > HELM + 86.0 || tick == length) {
            lose(i)
        }
    }

    private fun rescue() {
        fun valid(at: Int) = at >= caughtAt - EARLY && tick - at <= SIGNAL
        fresh = (if (valid(portPull)) 1 else 0) + (if (valid(starPull)) 2 else 0)
        val buoy = objects[caught]
        val u = caughtX + (0.5 - caughtX) * (heldFor / 27.0).coerceIn(0.0, 1.0)
        buoy.x = port + u * gap
        buoy.y = reachAt(u)
        if (fresh == 3 && !disabled && heldFor >= 5) {
            val clean = heldFor <= 31 && tick - hitAt > 45
            if (clean) quick++
            saved++
            chain++
            bestChain = maxOf(chain, bestChain)
            bonus = 100 + (if (clean) 30 else 0) + 10 * minOf(chain - 1, 5)
            score += bonus
            awardAt = tick
            lastId = caught
            buoy.state = 2
            caught = -1
            fresh = 0
            portPull = -1000
            starPull = -1000
            event = event or 2
        } else if (heldFor >= REACH || tick >= length) {
            lose(caught)
        }
    }

    // Events for this step: capture 1, saved 2, reef 4, missed 8. A score is final
    // only after a fresh pull on both sides. Holding either key never auto-plays.
    fun step(input: Int) {
        event = 0
        if (done) return
        tick++
        val mask = input and 15
        val p = mask and 3
        val s = mask and 12
        val a = when (p) {
            PORT_OUT -> -1
            PORT_IN -> 1
            else -> 0
        }
        val b = when (s) {
            STARBOARD_OUT -> 1
            STARBOARD_IN -> -1
            else -> 0
        }
        if (a < 0 && previous and 3 != PORT_OUT) portPull = tick
        if (b > 0 && previous and 12 != STARBOARD_OUT) starPull = tick
        previous = mask
        travel(a, b)
        for (item in objects) {
            if (item.state == 0 || item.state == 3 || item.state == 4) item.update(tick)
            if (item.kind != 0) hitRock(item)
        }
        for (i in objects.indices) {
            val item = objects[i]
            if (item.kind == 0) catchOrPass(i, item)
        }
        if (caught >= 0) rescue()
    }
}
