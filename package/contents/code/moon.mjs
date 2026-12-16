// Mean time from one new moon to the next, in days
const SYNODIC_MONTH = 29.530588853;

// How close (in degrees) the angle must be to 0/90/180/270 to count as
// exactly New/First Quarter/Full/Last Quarter. 6 degrees = approx 12 hours either side
const PRINCIPAL_WINDOW = 6;

const PHASE_NAMES = [
    "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
    "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"
];
const PHASE_EMOJI = [
    "🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"
];

function toRadians(deg) {
    return deg * Math.PI / 180;
}

function normalizeDegrees(deg) {
    return ((deg % 360) + 360) % 360;
}

// Julian Day: continuous day count starting in 4713 BCE.
// 2440587.5 = Julian Day of Unix epoch
// 86,400,000 ms = 1 day
function julianDay(date) {
    return date.getTime() / 86400000 + 2440587.5;
}

// The Sun's position along the ecliptic, in degrees.
// T = Julian centuries since 2000 CE
function sunLongitude(T) {
    const L0 = 280.46646 + 36000.76983 * T;             // mean longitude
    const M = toRadians(357.52911 + 35999.05029 * T);   // mean anomaly
    const C = (1.914602 - 0.004817 * T) * Math.sin(M)      // correction for
            + (0.019993 - 0.000101 * T) * Math.sin(2 * M)  // Earth's elliptical
            + 0.000289 * Math.sin(3 * M);                  // orbit
    return normalizeDegrees(L0 + C);
}

// The Moon's position along the ecliptic, in degrees.
function moonLongitude(T) {
    const L  = 218.3164477 + 481267.88123421 * T;            // mean longitude
    const D  = toRadians(297.8501921 + 445267.1114034 * T);  // mean elongation from Sun
    const M  = toRadians(357.5291092 + 35999.0502909 * T);   // Sun's mean anomaly
    const Mp = toRadians(134.9633964 + 477198.8675055 * T);  // Moon's mean anomaly
    const F  = toRadians(93.2720950 + 483202.0175233 * T);   // Moon's argument of latitude

    // The 13 largest periodic terms from Meeus, Astronomical Algorithms, table 47.A
    const correction =
          6.288774 * Math.sin(Mp)
        + 1.274027 * Math.sin(2 * D - Mp)
        + 0.658314 * Math.sin(2 * D)
        + 0.213618 * Math.sin(2 * Mp)
        - 0.185116 * Math.sin(M)
        - 0.114332 * Math.sin(2 * F)
        + 0.058793 * Math.sin(2 * D - 2 * Mp)
        + 0.057066 * Math.sin(2 * D - M - Mp)
        + 0.053322 * Math.sin(2 * D + Mp)
        + 0.045758 * Math.sin(2 * D - M)
        - 0.040923 * Math.sin(M - Mp)
        - 0.034720 * Math.sin(D)
        - 0.030383 * Math.sin(M + Mp);

    return normalizeDegrees(L + correction);
}

// Returns 0-7, an index into PHASE_NAMES / PHASE_EMOJI
function phaseIndex(angle) {
    for (let i = 0; i < 4; i++) {
        // Shortest distance between angle and i*90, accoutning for wraparound
        const diff = Math.abs(((angle - i * 90 + 540) % 360) - 180);
        if (diff <= PRINCIPAL_WINDOW) return i * 2;     // 0, 2, 4, 6: principal phases
    }
    return Math.floor(angle / 90) * 2 + 1;              // 1, 3, 5, 7: in-between phases
}

export function getMoonPhase(date) {
    const T = (julianDay(date) - 2451545.0) / 36525; // julian centuries since 2000 CE
    const angle = normalizeDegrees(moonLongitude(T) - sunLongitude(T));
    const index = phaseIndex(angle);

    return {
        angle: angle,       // 0 - 360 degrees
        illumination: (1 - Math.cos(toRadians(angle))) / 2,     // 0.0 - 1.0
        age: angle / 360 * SYNODIC_MONTH,       // approx days since new moon
        waxing: angle < 180,
        name: PHASE_NAMES[index],
        emoji: PHASE_EMOJI[index]
    }
}
