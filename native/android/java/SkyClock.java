package __PACKAGE__;

// The widget's clock: day or night, the phase of the day, the Moon's phase,
// and when the widget should next be redrawn. The same numbers as the app's
// src/lib/skyClock.ts (its tests check this file keeps them): the widget says
// night exactly when the app's sky and greeting do. Worked out from the
// phone's clock only: no network, no location.
//
// Plain Java (no Android classes), so it can be checked on its own.

import java.util.Calendar;
import java.util.TimeZone;

final class SkyClock {

    private SkyClock() {}

    /** Day is 06:00–18:00, as the app's greeting and lit earth have it. */
    static final int DAY_START = 6;
    static final int DAY_END = 18;

    /** The phases of the day, by the hour each begins: dawn, morning, noon, afternoon, dusk. */
    static final int[] DAY_PHASE_FROM = { 6, 8, 12, 14, 17 };

    static boolean isNight(double hour) {
        return hour < DAY_START || hour >= DAY_END;
    }

    /** 0 dawn … 4 dusk, or -1 at night. */
    static int dayPhase(double hour) {
        if (isNight(hour)) return -1;
        int p = 0;
        for (int i = 0; i < DAY_PHASE_FROM.length; i++) if (hour >= DAY_PHASE_FROM[i]) p = i;
        return p;
    }

    /** Where the sun is on its arc: 0 at six in the morning, 1 at six in the evening. */
    static double sunOnArc(double hour) {
        return Math.min(1, Math.max(0, (hour - DAY_START) / (double) (DAY_END - DAY_START)));
    }

    /** The local hour with minutes (0–24) at this moment, in this time zone. */
    static double localHour(long ms, TimeZone zone) {
        Calendar c = Calendar.getInstance(zone);
        c.setTimeInMillis(ms);
        return c.get(Calendar.HOUR_OF_DAY) + c.get(Calendar.MINUTE) / 60.0;
    }

    // ---- The Moon: J. Meeus, Astronomical Algorithms (2nd ed.), ch. 47 and eq. 48.4 ----

    static final double SYNODIC_MONTH = 29.530588853;

    /** [amplitude in degrees, multiples of D, M, M'] added to the mean elongation. */
    static final double[][] MOON_TERMS = {
        { 6.289, 0, 0, 1 },
        { -2.1, 0, 1, 0 },
        { 1.274, 2, 0, -1 },
        { 0.658, 2, 0, 0 },
        { 0.214, 0, 0, 2 },
        { 0.11, 1, 0, 0 },
    };

    private static double norm360(double x) {
        return ((x % 360) + 360) % 360;
    }

    /** The Moon's elongation from the Sun (0 new, 90 first quarter, 180 full, 270 last quarter). */
    static double moonElongation(long ms) {
        double jd = ms / 86400000.0 + 2440587.5;
        double t = (jd - 2451545.0) / 36525;
        double d = norm360(297.8501921 + 445267.1114034 * t);
        double m = norm360(357.5291092 + 35999.0502909 * t);
        double mp = norm360(134.9633964 + 477198.8675055 * t);
        double e = d;
        for (double[] term : MOON_TERMS) {
            e += term[0] * Math.sin(Math.toRadians(term[1] * d + term[2] * m + term[3] * mp));
        }
        return norm360(e);
    }

    /** How much of the Moon's face is lit, 0–1. */
    static double moonIllumination(double elongation) {
        return (1 - Math.cos(Math.toRadians(elongation))) / 2;
    }

    /** The four main phases are named for the day around them (about 12.2° a day). */
    static final double MAIN_PHASE_HALF_WIDTH = 12;

    /** 0 new, 1 waxing crescent, 2 first quarter, 3 waxing gibbous, 4 full, 5 waning gibbous, 6 last quarter, 7 waning crescent. */
    static int moonPhaseIndex(double elongation) {
        double e = norm360(elongation);
        for (int k = 0; k < 4; k++) {
            double d = Math.abs(e - k * 90);
            d = Math.min(d, 360 - d);
            if (d <= MAIN_PHASE_HALF_WIDTH) return k * 2;
        }
        return (int) Math.floor(e / 90) * 2 + 1;
    }

    /**
     * When the widget should be drawn again: by day every half hour (the sun
     * moves along its arc; the phases change on the hour), at night every
     * hour (the Moon's lit share moves by under 1% an hour). Always on the
     * hour or half hour, so the change to night or day is never late by more
     * than the system's own leeway for an inexact alarm.
     */
    static long nextRedraw(long ms, TimeZone zone) {
        Calendar c = Calendar.getInstance(zone);
        c.setTimeInMillis(ms);
        double hour = c.get(Calendar.HOUR_OF_DAY) + c.get(Calendar.MINUTE) / 60.0;
        int step = isNight(hour) ? 60 : 30;
        int minute = c.get(Calendar.MINUTE);
        int next = (minute / step + 1) * step;
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        c.set(Calendar.MINUTE, 0);
        c.add(Calendar.MINUTE, next);
        return c.getTimeInMillis();
    }
}
