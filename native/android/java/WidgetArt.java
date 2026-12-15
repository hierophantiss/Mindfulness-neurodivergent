package __PACKAGE__;

// The widget's picture, drawn whole into one Bitmap at the widget's size: a
// dark glass card, and on it the rainbow infinity sign (the neurodiversity
// lemniscate, the app's sign) as a ribbon of six parallel bands, red outside
// to violet inside, with a soft glow.
//   left loop  — the time: by night a deep night-purple sky with a few stars
//                and the Moon in its real phase (the terminator from the
//                Moon's elongation, SkyClock.java), its name and lit share;
//                by day the sky of the hour with the sun on its arc;
//   the middle — a round glass medallion with the guide cat's face (the white
//                cat with the rainbow infinity over its eyes, as in the app),
//                and its line under it («Πώς είσαι;»);
//   right loop — a glass drop, gold above and teal below, with a small play
//                sign: Small dose.
// Everything is drawn here, in code (no picture files: AGENTS.md), with the
// app's own colours (res/values/colors.xml, copies of src/index.css). The
// text is drawn too, in the system's sans; each touch area says it in words
// to a screen reader (QuickAccessWidget.java).
//
// The sign's geometry is in its own units (120 × 66, the curve from x 2 to
// 118, y 4 to 62, crossing at 60, 33), stretched to the card within a range
// of proportions. The touch areas (layout/quick_widget.xml, 3 : 2 : 3 across)
// fall on the two loops and the medallion.

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.text.TextPaint;
import android.text.TextUtils;

final class WidgetArt {

    private WidgetArt() {}

    /** What the picture says. */
    static final class Scene {
        boolean night;
        double hour;         // 0–24, local
        double elongation;   // the Moon, 0–360°
        String timeTitle;    // «Πρωί» / «Αύξων Μηνίσκος»
        String timeSub;      // «36% φωτισμένη», or "" by day
        String doseLabel;    // «Μικροδόση»
        String catLine1;     // «Πώς είσαι;» (or «Κεφ. 3»)
        String catLine2;     // "" (or the chapter's name)
        float cornerPx;      // the launcher's corner radius in the bitmap's pixels, or 0 for our own
    }

    /** The widest and narrowest the sign may be drawn (width : height of its curve). */
    static final float ASPECT_MIN = 2.0f;
    static final float ASPECT_MAX = 4.4f;

    // Where things are, in the sign's own units.
    private static final float U0 = 2, U1 = 118, V0 = 4, V1 = 62;
    private static final float LEFT_CX = 31, RIGHT_CX = 89, CROSS_U = 60, CROSS_V = 33;

    private static int color(Context c, int id) {
        return c.getColor(id);
    }

    private static int alpha(int color, float a) {
        return Color.argb(Math.round(Math.max(0, Math.min(1, a)) * 255), Color.red(color), Color.green(color), Color.blue(color));
    }

    /** The sky's colours at this hour, blended as the app's sky (src/lib/skyClock.ts SKY_STEPS). */
    static int[] skyColours(Context c, double hour) {
        int[][] steps = {
            { color(c, R.color.quick_sky_0_top), color(c, R.color.quick_sky_0_mid), color(c, R.color.quick_sky_0_bot) },
            { color(c, R.color.quick_sky_6_top), color(c, R.color.quick_sky_6_mid), color(c, R.color.quick_sky_6_bot) },
            { color(c, R.color.quick_sky_12_top), color(c, R.color.quick_sky_12_mid), color(c, R.color.quick_sky_12_bot) },
            { color(c, R.color.quick_sky_18_top), color(c, R.color.quick_sky_18_mid), color(c, R.color.quick_sky_18_bot) },
            { color(c, R.color.quick_sky_0_top), color(c, R.color.quick_sky_0_mid), color(c, R.color.quick_sky_0_bot) },
        };
        int[] times = { 0, 6, 12, 18, 24 };
        int i = 0;
        while (i < times.length - 2 && hour > times[i + 1]) i++;
        double t = Math.min(1, Math.max(0, (hour - times[i]) / (times[i + 1] - times[i])));
        double f = t * t * (3 - 2 * t);
        int[] out = new int[3];
        for (int k = 0; k < 3; k++) {
            int a = steps[i][k], b = steps[i + 1][k];
            out[k] = Color.rgb(
                (int) Math.round(Color.red(a) + (Color.red(b) - Color.red(a)) * f),
                (int) Math.round(Color.green(a) + (Color.green(b) - Color.green(a)) * f),
                (int) Math.round(Color.blue(a) + (Color.blue(b) - Color.blue(a)) * f));
        }
        return out;
    }

    /** The light on the earth's rim at this hour (index.css --earth-rim-*): the sun's glow by day. */
    private static int rim(Context c, int dayPhase) {
        if (dayPhase == 0) return color(c, R.color.quick_rim_dawn);
        if (dayPhase == 4) return color(c, R.color.quick_rim_dusk);
        return color(c, R.color.quick_rim_day);
    }

    /** The six bands of the ribbon, from the outside of a loop to its inside. */
    private static int[] bands(Context c) {
        return new int[] {
            color(c, R.color.quick_band_1), color(c, R.color.quick_band_2), color(c, R.color.quick_band_3),
            color(c, R.color.quick_band_4), color(c, R.color.quick_band_5), color(c, R.color.quick_band_6),
        };
    }

    static Bitmap draw(Context c, int w, int h, float dp, Scene s) {
        w = Math.max(1, w);
        h = Math.max(1, h);
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bmp);
        // Transparent outside the card: the bitmap starts clear.

        // 1. The card: dark glass, a light edge, lit a little from above.
        float edgeW = Math.max(1, 0.8f * dp);
        RectF card = new RectF(edgeW / 2, edgeW / 2, w - edgeW / 2, h - edgeW / 2);
        float corner = s.cornerPx > 0 ? s.cornerPx : 20 * dp;
        corner = Math.min(corner, Math.min(card.width(), card.height()) * 0.25f);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new LinearGradient(0, card.top, 0, card.bottom,
            alpha(color(c, R.color.quick_surface), 0.93f), alpha(color(c, R.color.quick_bg), 0.95f), Shader.TileMode.CLAMP));
        cv.drawRoundRect(card, corner, corner, p);
        p.setShader(new RadialGradient(card.left + card.width() * 0.3f, card.top, card.width() * 0.6f,
            alpha(color(c, R.color.quick_ink), 0.05f), alpha(color(c, R.color.quick_ink), 0f), Shader.TileMode.CLAMP));
        cv.drawRoundRect(card, corner, corner, p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(edgeW);
        p.setShader(new LinearGradient(0, card.top, 0, card.bottom,
            alpha(color(c, R.color.quick_ink), 0.16f), alpha(color(c, R.color.quick_ink), 0.06f), Shader.TileMode.CLAMP));
        cv.drawRoundRect(card, corner, corner, p);

        // 2. The sign's box: the card less its margin and the ribbon's half width and glow.
        float pad = Math.max(5 * dp, Math.min(card.height(), card.width() / 2.2f) * 0.045f);
        float avH = card.height() - 2 * pad;
        float band = clamp(avH * 0.09f, 5.5f * dp, 19 * dp);          // the whole ribbon, six bands
        float inset = pad + band / 2 + band * 0.25f;
        float bw = w - 2 * inset, bh = h - 2 * inset;
        if (bw / bh > ASPECT_MAX) bw = bh * ASPECT_MAX;
        else if (bw / bh < ASPECT_MIN) bh = bw / ASPECT_MIN;
        float ix = (w - bw) / 2, iy = (h - bh) / 2;
        Mapper m = new Mapper(ix, iy, bw / (U1 - U0), bh / (V1 - V0));
        Path left = m.leftLoop(), right = m.rightLoop();

        // The loops' rooms, as ellipses inside the ribbon.
        float lcx = m.x(LEFT_CX), rcx = m.x(RIGHT_CX), cy = m.y(CROSS_V);
        float rx = (m.x(LEFT_CX) - m.x(U0)) - band / 2 - 2 * dp;
        float ry = (m.y(CROSS_V) - m.y(V0)) - band / 2 - 2 * dp;

        // 3. The loops' insides.
        int dayPhase = SkyClock.dayPhase(s.hour);
        drawLeftSky(c, cv, left, lcx, cy, rx, ry, s, dayPhase);
        drawRightInside(c, cv, right, rcx, cy, rx, ry);

        // 4. The ribbon, with its glow.
        drawRibbon(c, cv, left, right, band);

        // 5. The medallion where the loops cross, and its line under it.
        float labelSize = clamp(bh * 0.07f, 9 * dp, 12.5f * dp);
        TextPaint label = textPaint(c, labelSize, R.color.quick_ink, true, dp);
        boolean two = s.catLine2 != null && !s.catLine2.isEmpty();
        float lineH = labelSize * 1.22f;
        float mr = Math.min(bh * 0.215f, bw * 0.095f);
        float mcx = m.x(CROSS_U), mcy = m.y(CROSS_V) - (two ? lineH * 0.35f : 0);
        float gap = Math.max(2 * dp, mr * 0.08f);
        float textBottom = card.bottom - pad * 0.6f;
        float wanted = mcy + mr + gap + lineH * (two ? 2 : 1);
        if (wanted > textBottom) mr = Math.max(14 * dp, mr - (wanted - textBottom));
        drawMedallion(c, cv, mcx, mcy, mr, dp);
        drawCat(c, cv, mcx, mcy, mr * 0.78f, dp);
        float ty = Math.min(mcy + mr + gap, textBottom - lineH * (two ? 2 : 1));
        float labelW = Math.min(Math.max(mr * 3.4f, 96 * dp), (rcx - lcx) * 0.9f);
        float usedW;
        if (two) {
            TextPaint gold = textPaint(c, labelSize, R.color.quick_gold_ink, true, dp);
            String l1 = fit(gold, s.catLine1, labelW, labelSize, 8 * dp);
            drawCentred(cv, gold, l1, mcx, ty, lineH);
            TextPaint small = textPaint(c, labelSize * 0.9f, R.color.quick_ink, false, dp);
            String l2 = fit(small, s.catLine2, labelW, labelSize * 0.9f, 8 * dp);
            drawCentred(cv, small, l2, mcx, ty + lineH, lineH);
            usedW = Math.max(gold.measureText(l1), small.measureText(l2));
        } else {
            String l1 = fit(label, s.catLine1, labelW, labelSize, 8 * dp);
            drawCentred(cv, label, l1, mcx, ty, lineH);
            usedW = label.measureText(l1);
        }
        // The loops' words keep clear of the medallion's line.
        RectF avoid = new RectF(mcx - usedW / 2 - 4 * dp, ty, mcx + usedW / 2 + 4 * dp, ty + lineH * (two ? 2 : 1));
        // ... and of the medallion itself (a circle, with a little air).
        float[] medal = { mcx, mcy, mr + 4 * dp };

        // 6. The loops' content: an icon with its words, in the room each loop has.
        float titleSize = clamp(ry * 0.2f, 9.5f * dp, 16 * dp);
        Icon timeIcon = s.night
            ? (cvs, x, y, size) -> drawMoon(c, cvs, x, y, size / 2, s.elongation, dp)
            : (cvs, x, y, size) -> drawSun(c, cvs, x, y, size, SkyClock.sunOnArc(s.hour), rim(c, dayPhase), dp);
        if (s.night) drawStars(c, cv, lcx, cy, rx, ry, dp);
        drawBlock(c, cv, lcx, cy, rx, ry, avoid, medal, timeIcon, s.timeTitle, s.timeSub, titleSize, dp);
        Icon doseIcon = (cvs, x, y, size) -> drawDrop(c, cvs, x, y, size, dp);
        drawBlock(c, cv, rcx, cy, rx, ry, avoid, medal, doseIcon, s.doseLabel, "", titleSize, dp);
        return bmp;
    }

    // ---- The ribbon ----

    /**
     * Six parallel bands along each loop, red on the outside to violet on the
     * inside: each loop's stroke, the outer half clipped to outside the loop
     * (red, orange, yellow) and the inner half to inside it (violet, blue,
     * green), so the bands stay parallel all the way round. A soft glow under
     * it, warm outside and violet inside.
     */
    private static void drawRibbon(Context c, Canvas cv, Path left, Path right, float band) {
        int[] col = bands(c);
        float b = band / 6;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setStrokeCap(Paint.Cap.ROUND);

        Path both = new Path();
        both.addPath(left);
        both.addPath(right);
        Path outsideBoth = new Path(both);
        outsideBoth.setFillType(Path.FillType.INVERSE_WINDING);

        // The glow: outside the loops in the red, inside them in the violet.
        Paint glow = new Paint(p);
        glow.setMaskFilter(new BlurMaskFilter(band * 0.75f, BlurMaskFilter.Blur.NORMAL));
        glow.setStrokeWidth(band * 1.15f);
        cv.save();
        cv.clipPath(outsideBoth);
        glow.setColor(alpha(col[0], 0.42f));
        cv.drawPath(both, glow);
        cv.restore();
        for (Path loop : new Path[] { left, right }) {
            cv.save();
            cv.clipPath(loop);
            glow.setColor(alpha(col[5], 0.42f));
            cv.drawPath(loop, glow);
            cv.restore();
        }

        int seamColour = alpha(color(c, R.color.quick_bg), 0.35f);
        float seam = Math.max(0.6f, b * 0.14f);
        for (Path loop : new Path[] { left, right }) {
            Path outside = new Path(loop);
            outside.setFillType(Path.FillType.INVERSE_WINDING);
            // Each half: its widest band first, then a fine dark seam and the next band over it.
            for (int half = 0; half < 2; half++) {
                cv.save();
                cv.clipPath(half == 0 ? outside : loop);
                for (int k = 0; k < 3; k++) {
                    float width = (6 - 2 * k) * b;
                    if (k > 0) {
                        p.setColor(seamColour);
                        p.setStrokeWidth(width + seam);
                        cv.drawPath(loop, p);
                        width -= seam;
                    }
                    p.setColor(half == 0 ? col[k] : col[5 - k]);
                    p.setStrokeWidth(width);
                    cv.drawPath(loop, p);
                }
                cv.restore();
            }
            // The seam between the yellow and the green, along the curve itself.
            p.setColor(seamColour);
            p.setStrokeWidth(seam);
            cv.drawPath(loop, p);
        }

        // A soft light along the middle of the ribbon, as on glass tubes.
        Paint shine = new Paint(p);
        shine.setColor(alpha(color(c, R.color.quick_ink), 0.10f));
        shine.setStrokeWidth(b * 0.6f);
        shine.setMaskFilter(new BlurMaskFilter(Math.max(0.5f, b * 0.4f), BlurMaskFilter.Blur.NORMAL));
        cv.drawPath(both, shine);
    }

    // ---- The loops' insides ----

    /** The left loop: the night's deep purple, or the sky of the hour by day. */
    private static void drawLeftSky(Context c, Canvas cv, Path loop, float cx, float cy, float rx, float ry, Scene s, int dayPhase) {
        int[] sky = skyColours(c, s.hour);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new LinearGradient(0, cy - ry, 0, cy + ry, sky, new float[] { 0f, 0.5f, 1f }, Shader.TileMode.CLAMP));
        cv.drawPath(loop, p);
        if (s.night) {
            int nebula = color(c, R.color.quick_nebula), lav = color(c, R.color.quick_lav_bg);
            p.setShader(new RadialGradient(cx, cy + ry * 0.55f, Math.max(1, ry * 1.25f),
                new int[] { alpha(nebula, 0.30f), alpha(lav, 0.30f), alpha(lav, 0f) },
                new float[] { 0f, 0.5f, 1f }, Shader.TileMode.CLAMP));
        } else {
            int glow = rim(c, dayPhase);
            p.setShader(new RadialGradient(cx, cy + ry * 0.3f, Math.max(1, ry * 1.2f),
                alpha(glow, 0.20f), alpha(glow, 0f), Shader.TileMode.CLAMP));
        }
        cv.drawPath(loop, p);
    }

    /** The right loop: the card's own dark, a little deeper, with a faint light where the drop is. */
    private static void drawRightInside(Context c, Canvas cv, Path loop, float cx, float cy, float rx, float ry) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new LinearGradient(0, cy - ry, 0, cy + ry,
            color(c, R.color.quick_relief_bottom), color(c, R.color.quick_bg), Shader.TileMode.CLAMP));
        cv.drawPath(loop, p);
        p.setShader(new RadialGradient(cx, cy - ry * 0.2f, Math.max(1, ry * 0.9f),
            alpha(color(c, R.color.quick_teal_deep), 0.10f), alpha(color(c, R.color.quick_teal_deep), 0f), Shader.TileMode.CLAMP));
        cv.drawPath(loop, p);
    }

    /** A few stars in the night loop, always in the same places (none on the Moon or under the words). */
    private static void drawStars(Context c, Canvas cv, float cx, float cy, float rx, float ry, float dp) {
        int gold = color(c, R.color.quick_gold_ink), blue = color(c, R.color.quick_star_blue), ink = color(c, R.color.quick_ink);
        // [x, y] in the loop's room (−1…1), size as a share of ry, 0 gold / 1 blue.
        float[][] sparkles = { { 0.66f, -0.42f, 0.075f, 0 }, { -0.62f, -0.04f, 0.05f, 0 }, { 0.70f, 0.06f, 0.05f, 1 }, { -0.42f, -0.62f, 0.035f, 0 } };
        float[][] dots = { { -0.22f, -0.80f }, { 0.22f, -0.84f }, { -0.78f, -0.30f }, { 0.82f, -0.18f }, { -0.36f, 0.86f }, { 0.30f, 0.88f }, { -0.82f, 0.30f }, { 0.48f, -0.70f } };
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(alpha(ink, 0.45f));
        for (float[] d : dots) cv.drawCircle(cx + d[0] * rx, cy + d[1] * ry, Math.max(0.6f * dp, ry * 0.012f), p);
        for (float[] st : sparkles) {
            float x = cx + st[0] * rx, y = cy + st[1] * ry, r = Math.max(2 * dp, st[2] * ry);
            int col = st[3] == 0 ? gold : blue;
            Paint g = new Paint(Paint.ANTI_ALIAS_FLAG);
            g.setColor(alpha(col, 0.5f));
            g.setMaskFilter(new BlurMaskFilter(r * 0.7f, BlurMaskFilter.Blur.NORMAL));
            cv.drawCircle(x, y, r * 0.35f, g);
            p.setColor(alpha(col, 0.9f));
            cv.drawPath(sparkle(x, y, r), p);
        }
    }

    /** A four-pointed star. */
    private static Path sparkle(float x, float y, float r) {
        Path s = new Path();
        float k = r * 0.16f;
        s.moveTo(x, y - r);
        s.quadTo(x + k, y - k, x + r, y);
        s.quadTo(x + k, y + k, x, y + r);
        s.quadTo(x - k, y + k, x - r, y);
        s.quadTo(x - k, y - k, x, y - r);
        s.close();
        return s;
    }

    // ---- An icon with its words, in a loop ----

    private interface Icon { void draw(Canvas cv, float cx, float cy, float size); }

    private interface Room { float width(float top, float lineH); }

    /**
     * The icon above its title and the smaller gold line, centred in the
     * loop's room (an ellipse); each line as wide as the loop is at its
     * height. When the loop is low and wide (a short widget), the icon goes
     * beside the words.
     */
    private static void drawBlock(Context c, Canvas cv, float cx, float cy, float rx, float ry, RectF avoid, float[] medal, Icon icon,
                                  String title, String sub, float titleSize, float dp) {
        TextPaint tp = textPaint(c, titleSize, R.color.quick_ink, true, dp);
        float subSize = titleSize * 0.82f;
        // Half the room a line has: the loop's width at its height, and clear of `avoid` beside it.
        Room room = (y, h) -> {
            float half = chord(rx, ry, cy, y, h);
            if (y < avoid.bottom && y + h > avoid.top) {
                half = Math.min(half, cx < avoid.left ? avoid.left - cx : cx > avoid.right ? cx - avoid.right : half);
            }
            // The medallion's width at the line's nearest point to its centre.
            float dy = Math.max(0, Math.max(medal[1] - (y + h), y - medal[1]));
            if (dy < medal[2]) {
                float mw = (float) Math.sqrt(medal[2] * medal[2] - dy * dy);
                half = Math.min(half, Math.abs(medal[0] - cx) - mw);
            }
            return Math.max(0, half * 2);
        };
        TextPaint sp = textPaint(c, subSize, R.color.quick_gold_ink, false, dp);
        boolean hasSub = sub != null && !sub.isEmpty();
        float minSize = 8.5f * dp;
        float lh = titleSize * 1.2f, sh = hasSub ? subSize * 1.25f : 0;

        boolean side = ry < 34 * dp && rx / ry > 1.7f;
        if (!side) {
            float iconH = ry * 0.74f;
            float gap = ry * 0.10f;
            // One title line if it fits (a little smaller if need be), else two.
            float total = iconH + gap + lh + sh;
            float top = cy - total / 2;
            String[] lines = wrap(tp, title, room.width(top + iconH + gap, lh), titleSize, minSize);
            if (lines.length > 1) {
                total += lh;
                iconH = Math.max(ry * 0.5f, iconH - lh * 0.6f);
                total -= lh * 0.6f;
                top = cy - total / 2;
            }
            if (top < cy - ry * 0.98f) top = cy - ry * 0.98f;
            icon.draw(cv, cx, top + iconH / 2, iconH);
            float y = top + iconH + gap;
            lh = tp.getTextSize() * 1.2f;
            for (String line : lines) {
                drawCentred(cv, tp, fit(tp, line, room.width(y, lh), tp.getTextSize(), minSize), cx, y, lh);
                y += lh;
            }
            if (hasSub) drawCentred(cv, sp, fit(sp, sub, room.width(y, sh), subSize, minSize), cx, y, sh);
        } else {
            // Side by side: the icon on the left, the words on the right, both centred on the loop.
            float iconH = Math.min(ry * 1.25f, rx * 0.5f);
            float gap = 5 * dp;
            float textH = lh + sh;
            // (Beside the icon the words are not centred on the loop: only the loop's own width counts here.)
            float textW = Math.min(chord(rx, ry, cy, cy - textH / 2, textH) * 2, rx * 2) - iconH - gap;
            String t = fit(tp, title, textW, titleSize, minSize);
            String s2 = hasSub ? fit(sp, sub, textW, subSize, minSize) : "";
            float widest = Math.max(tp.measureText(t), hasSub ? sp.measureText(s2) : 0);
            float x = cx - (iconH + gap + widest) / 2;
            icon.draw(cv, x + iconH / 2, cy, iconH);
            float tx = x + iconH + gap;
            float y = cy - textH / 2;
            tp.setTextAlign(Paint.Align.LEFT);
            sp.setTextAlign(Paint.Align.LEFT);
            drawLine(cv, tp, t, tx, y, lh);
            if (hasSub) drawLine(cv, sp, s2, tx, y + lh, sh);
        }
    }

    /** Half the width of the ellipse (rx, ry) about cy, at the narrower end of a line from y to y + lineH. */
    private static float chord(float rx, float ry, float cy, float y, float lineH) {
        float d = Math.max(Math.abs(y - cy), Math.abs(y + lineH - cy)) / ry;
        return (float) (rx * Math.sqrt(Math.max(0.04, 1 - d * d))) * 0.92f;
    }

    // ---- The Moon ----

    /**
     * The Moon in its phase, as the northern hemisphere sees it (waxing: lit
     * on the right): a grey disc with soft maria, its lit part cream to pale
     * gold, the terminator soft, a faint halo as bright as the Moon is full.
     */
    static void drawMoon(Context c, Canvas cv, float cx, float cy, float r, double elongation, float dp) {
        double lit = SkyClock.moonIllumination(elongation);
        int cream = color(c, R.color.quick_moon_light), goldTop = color(c, R.color.quick_gold_top);
        int goldBottom = color(c, R.color.quick_gold_bottom), grey = color(c, R.color.quick_moon_grey);
        int dark = color(c, R.color.quick_moon_dark);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        // The halo.
        float ha = (float) (0.10 + 0.16 * lit);
        p.setShader(new RadialGradient(cx, cy, r * 1.9f,
            new int[] { alpha(cream, ha), alpha(cream, ha * 0.35f), alpha(cream, 0f) },
            new float[] { 0.5f, 0.72f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(cx, cy, r * 1.9f, p);
        // The dark disc, lit a little from the upper left.
        p.setShader(new RadialGradient(cx - r * 0.35f, cy - r * 0.4f, r * 1.7f,
            new int[] { grey, alpha(grey, 0.75f), dark }, new float[] { 0f, 0.45f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(cx, cy, r, p);
        p.setShader(null);

        Path disc = new Path();
        disc.addCircle(cx, cy, r, Path.Direction.CW);
        cv.save();
        cv.clipPath(disc);
        // The lit part, its terminator softened a little (the limb stays sharp: the disc clips it).
        boolean waxing = (((elongation % 360) + 360) % 360) < 180;
        Paint l = new Paint(Paint.ANTI_ALIAS_FLAG);
        l.setShader(new RadialGradient(cx + (waxing ? -0.25f : 0.25f) * r, cy - r * 0.3f, r * 1.5f,
            new int[] { cream, goldTop, goldBottom }, new float[] { 0.2f, 0.75f, 1f }, Shader.TileMode.CLAMP));
        l.setMaskFilter(new BlurMaskFilter(Math.max(0.6f * dp, r * 0.06f), BlurMaskFilter.Blur.NORMAL));
        cv.drawPath(litPart(cx, cy, r, r * 1.2f, elongation), l);
        // The maria and a few craters, over both parts.
        float[][] maria = {
            { -0.34f, -0.30f, 0.24f }, { 0.06f, -0.46f, 0.15f }, { -0.06f, 0.06f, 0.26f }, { 0.36f, 0.20f, 0.18f },
            { -0.44f, 0.36f, 0.14f }, { 0.34f, -0.14f, 0.10f }, { -0.12f, 0.58f, 0.11f }, { 0.52f, -0.40f, 0.08f },
        };
        Paint mp = new Paint(Paint.ANTI_ALIAS_FLAG);
        mp.setColor(alpha(dark, 0.22f));
        mp.setMaskFilter(new BlurMaskFilter(Math.max(0.5f * dp, r * 0.05f), BlurMaskFilter.Blur.NORMAL));
        for (float[] k : maria) cv.drawCircle(cx + k[0] * r, cy + k[1] * r, k[2] * r, mp);
        mp.setMaskFilter(null);
        mp.setStyle(Paint.Style.STROKE);
        mp.setStrokeWidth(Math.max(0.5f * dp, r * 0.025f));
        mp.setColor(alpha(dark, 0.18f));
        float[][] craters = { { 0.22f, 0.52f, 0.06f }, { -0.58f, -0.06f, 0.05f }, { 0.60f, 0.04f, 0.045f }, { -0.24f, -0.66f, 0.04f } };
        for (float[] k : craters) cv.drawCircle(cx + k[0] * r, cy + k[1] * r, k[2] * r, mp);
        cv.restore();
        // A fine rim.
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(Math.max(0.6f * dp, r * 0.02f));
        p.setColor(alpha(cream, 0.18f));
        cv.drawCircle(cx, cy, r, p);
    }

    /**
     * The lit part of the disc: the bright limb (drawn out to `limb`, beyond
     * the disc, which clips it) and the terminator, a half-ellipse whose width
     * is r·|cos(elongation)|.
     */
    static Path litPart(float cx, float cy, float r, float limb, double elongation) {
        double e = ((elongation % 360) + 360) % 360;
        boolean waxing = e < 180;
        float k = (float) Math.cos(Math.toRadians(e)); // 1 new, 0 quarter, -1 full
        Path path = new Path();
        RectF outer = new RectF(cx - limb, cy - limb, cx + limb, cy + limb);
        // The bright limb: the right half while waxing, the left half while waning.
        path.arcTo(outer, -90, waxing ? 180 : -180, true);
        // Back to the top along the terminator.
        float tw = Math.max(0.01f, Math.abs(k) * r);
        RectF term = new RectF(cx - tw, cy - r, cx + tw, cy + r);
        // Crescent (k > 0): the terminator bulges towards the lit side; gibbous: away from it.
        boolean towardsLit = k > 0;
        float sweep = (waxing == towardsLit) ? -180 : 180;
        path.arcTo(term, 90, sweep, false);
        path.close();
        return path;
    }

    // ---- The sun ----

    /** By day: the sun on its arc from the morning horizon to the evening one, low and warm at dawn and dusk. */
    static void drawSun(Context c, Canvas cv, float cx, float cy, float size, double along, int glowColour, float dp) {
        float ra = size * 0.62f;
        float horizon = cy + size * 0.30f;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setStrokeWidth(Math.max(1 * dp, size * 0.018f));
        p.setColor(alpha(glowColour, 0.30f));
        cv.drawArc(new RectF(cx - ra, horizon - ra * 0.85f, cx + ra, horizon + ra * 0.85f), 180, 180, false, p);
        p.setShader(new LinearGradient(cx - ra * 1.2f, 0, cx + ra * 1.2f, 0,
            new int[] { alpha(glowColour, 0f), alpha(glowColour, 0.65f), alpha(glowColour, 0f) }, null, Shader.TileMode.CLAMP));
        cv.drawLine(cx - ra * 1.2f, horizon, cx + ra * 1.2f, horizon, p);
        p.setShader(null);

        double a = Math.PI * (1 - along);
        float sx = cx + (float) (ra * Math.cos(a));
        float sy = horizon - (float) (ra * 0.85f * Math.sin(a));
        float sr = size * 0.21f;
        int light = color(c, R.color.quick_sun_light), gold = color(c, R.color.quick_sun), deep = color(c, R.color.quick_sun_deep);
        cv.save();
        cv.clipRect(cx - size * 2, cy - size * 2, cx + size * 2, horizon);
        Paint g = new Paint(Paint.ANTI_ALIAS_FLAG);
        g.setColor(alpha(glowColour, 0.55f));
        g.setMaskFilter(new BlurMaskFilter(sr * 1.4f, BlurMaskFilter.Blur.NORMAL));
        cv.drawCircle(sx, sy, sr * 1.25f, g);
        Paint sun = new Paint(Paint.ANTI_ALIAS_FLAG);
        sun.setShader(new RadialGradient(sx - sr * 0.3f, sy - sr * 0.3f, sr * 1.4f,
            new int[] { light, gold, deep }, new float[] { 0f, 0.55f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(sx, sy, sr, sun);
        cv.restore();
    }

    // ---- Small dose: the drop ----

    /** The drop's outline: its tip at (0, −1), its round bottom about (0, 0.32), in units of `u` about (cx, cy). */
    private static Path dropPath(float cx, float cy, float u) {
        Path d = new Path();
        float rr = 0.66f, oy = 0.32f;
        d.moveTo(cx, cy - u);
        d.cubicTo(cx + 0.10f * u, cy - 0.70f * u, cx + rr * u, cy - 0.30f * u, cx + rr * u, cy + oy * u);
        d.arcTo(new RectF(cx - rr * u, cy + (oy - rr) * u, cx + rr * u, cy + (oy + rr) * u), 0, 180, false);
        d.cubicTo(cx - rr * u, cy - 0.30f * u, cx - 0.10f * u, cy - 0.70f * u, cx, cy - u);
        d.close();
        return d;
    }

    /** A glass drop, gold above and teal below, with a small play sign inside and a soft glow. */
    static void drawDrop(Context c, Canvas cv, float cx, float cy, float size, float dp) {
        float u = size / 2;
        int gold = color(c, R.color.quick_gold_ink), goldTop = color(c, R.color.quick_gold_top), goldBottom = color(c, R.color.quick_gold_bottom);
        int teal = color(c, R.color.quick_teal), tealDeep = color(c, R.color.quick_teal_deep);
        int light = color(c, R.color.quick_fur_light), cream = color(c, R.color.quick_moon_light);
        Path drop = dropPath(cx, cy, u);

        Paint glow = new Paint(Paint.ANTI_ALIAS_FLAG);
        glow.setShader(new LinearGradient(0, cy - u, 0, cy + u, alpha(gold, 0.45f), alpha(teal, 0.35f), Shader.TileMode.CLAMP));
        glow.setMaskFilter(new BlurMaskFilter(u * 0.35f, BlurMaskFilter.Blur.NORMAL));
        cv.drawPath(drop, glow);

        Paint body = new Paint(Paint.ANTI_ALIAS_FLAG);
        body.setShader(new LinearGradient(0, cy - u, 0, cy + u,
            new int[] { alpha(goldTop, 0.92f), alpha(goldBottom, 0.86f), alpha(teal, 0.80f), alpha(tealDeep, 0.88f) },
            new float[] { 0f, 0.38f, 0.78f, 1f }, Shader.TileMode.CLAMP));
        cv.drawPath(drop, body);

        cv.save();
        cv.clipPath(drop);
        // Depth: a little shade along the right, light along the left.
        Paint shade = new Paint(Paint.ANTI_ALIAS_FLAG);
        shade.setShader(new LinearGradient(cx - u * 0.7f, 0, cx + u * 0.7f, 0,
            alpha(light, 0.10f), alpha(color(c, R.color.quick_bg), 0.22f), Shader.TileMode.CLAMP));
        cv.drawPath(drop, shade);
        Paint hi = new Paint(Paint.ANTI_ALIAS_FLAG);
        hi.setStyle(Paint.Style.STROKE);
        hi.setStrokeCap(Paint.Cap.ROUND);
        hi.setStrokeWidth(u * 0.10f);
        hi.setColor(alpha(light, 0.55f));
        hi.setMaskFilter(new BlurMaskFilter(Math.max(0.5f * dp, u * 0.03f), BlurMaskFilter.Blur.NORMAL));
        Path streak = new Path();
        streak.moveTo(cx - 0.14f * u, cy - 0.58f * u);
        streak.quadTo(cx - 0.46f * u, cy - 0.16f * u, cx - 0.44f * u, cy + 0.26f * u);
        cv.drawPath(streak, hi);
        hi.setStyle(Paint.Style.FILL);
        hi.setColor(alpha(light, 0.30f));
        cv.drawOval(new RectF(cx + 0.02f * u, cy + 0.74f * u, cx + 0.36f * u, cy + 0.86f * u), hi);
        cv.restore();

        Paint rimP = new Paint(Paint.ANTI_ALIAS_FLAG);
        rimP.setStyle(Paint.Style.STROKE);
        rimP.setStrokeWidth(Math.max(0.8f * dp, u * 0.035f));
        rimP.setShader(new LinearGradient(0, cy - u, 0, cy + u, alpha(goldTop, 0.85f), alpha(teal, 0.6f), Shader.TileMode.CLAMP));
        cv.drawPath(drop, rimP);

        // The play sign, rounded, cream with a glow.
        float px = cx + 0.04f * u, py = cy + 0.30f * u, ps = 0.24f * u;
        Path play = new Path();
        play.moveTo(px - ps * 0.75f, py - ps);
        play.lineTo(px + ps, py);
        play.lineTo(px - ps * 0.75f, py + ps);
        play.close();
        Paint pg = new Paint(Paint.ANTI_ALIAS_FLAG);
        pg.setColor(alpha(goldTop, 0.8f));
        pg.setMaskFilter(new BlurMaskFilter(ps * 0.6f, BlurMaskFilter.Blur.NORMAL));
        cv.drawPath(play, pg);
        Paint pp = new Paint(Paint.ANTI_ALIAS_FLAG);
        pp.setStyle(Paint.Style.FILL_AND_STROKE);
        pp.setStrokeJoin(Paint.Join.ROUND);
        pp.setStrokeWidth(ps * 0.35f);
        pp.setShader(new LinearGradient(0, py - ps, 0, py + ps, cream, goldTop, Shader.TileMode.CLAMP));
        cv.drawPath(play, pp);
    }

    // ---- The medallion and the cat ----

    /** A round glass medallion: a shadow under it, the ribbon showing faintly through, a light rim. */
    private static void drawMedallion(Context c, Canvas cv, float cx, float cy, float r, float dp) {
        int bg = color(c, R.color.quick_bg), surface = color(c, R.color.quick_surface), ink = color(c, R.color.quick_ink);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(alpha(bg, 0.55f));
        p.setMaskFilter(new BlurMaskFilter(r * 0.22f, BlurMaskFilter.Blur.NORMAL));
        cv.drawCircle(cx, cy + r * 0.06f, r * 1.02f, p);
        p.setMaskFilter(null);
        p.setColor(Color.BLACK); // opaque, so the shader's own alphas hold
        p.setShader(new RadialGradient(cx, cy - r * 0.35f, r * 1.4f,
            new int[] { alpha(color(c, R.color.quick_relief_top), 0.70f), alpha(color(c, R.color.quick_relief_top), 0.55f), alpha(surface, 0.72f) },
            new float[] { 0f, 0.55f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(cx, cy, r, p);
        p.setShader(null);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(Math.max(0.8f * dp, r * 0.025f));
        p.setShader(new LinearGradient(0, cy - r, 0, cy + r, alpha(ink, 0.45f), alpha(ink, 0.14f), Shader.TileMode.CLAMP));
        cv.drawCircle(cx, cy, r, p);
        p.setShader(null);
        // The glass's light, on its upper edge.
        p.setStrokeWidth(Math.max(1 * dp, r * 0.05f));
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(alpha(ink, 0.14f));
        float ri = r * 0.9f;
        cv.drawArc(new RectF(cx - ri, cy - ri, cx + ri, cy + ri), 205, 130, false, p);
    }

    /**
     * The guide cat's face, frontal, as the app's cat (public/cat-192.png):
     * white, pointed ears pink inside, the rainbow infinity over its eyes like
     * a mask, a small nose, a small smile and whiskers. In units of `u` (half
     * the face's width with its ears) about (cx, cy).
     */
    static void drawCat(Context c, Canvas cv, float cx, float cy, float u, float dp) {
        int furLight = color(c, R.color.quick_fur_light), fur = color(c, R.color.quick_fur), furShade = color(c, R.color.quick_fur_shade);
        int line = color(c, R.color.quick_moon_grey), ear = color(c, R.color.quick_rose_ink), nose = color(c, R.color.quick_rose_dot);
        float oy = cy + 0.13f * u; // the face's middle, so that ears to chin sit centred
        Pt f = new Pt(cx, oy, u);

        Path face = new Path();
        face.moveTo(f.x(0), f.y(-0.46f));
        face.cubicTo(f.x(0.40f), f.y(-0.47f), f.x(0.80f), f.y(-0.30f), f.x(0.80f), f.y(0.06f));
        face.cubicTo(f.x(0.80f), f.y(0.40f), f.x(0.44f), f.y(0.64f), f.x(0), f.y(0.64f));
        face.cubicTo(f.x(-0.44f), f.y(0.64f), f.x(-0.80f), f.y(0.40f), f.x(-0.80f), f.y(0.06f));
        face.cubicTo(f.x(-0.80f), f.y(-0.30f), f.x(-0.40f), f.y(-0.47f), f.x(0), f.y(-0.46f));
        face.close();
        for (int side = -1; side <= 1; side += 2) {
            Path e = new Path();
            e.moveTo(f.x(side * 0.78f), f.y(-0.02f));
            e.lineTo(f.x(side * 0.72f), f.y(-0.74f));
            e.quadTo(f.x(side * 0.71f), f.y(-0.90f), f.x(side * 0.57f), f.y(-0.82f));
            e.lineTo(f.x(side * 0.16f), f.y(-0.44f));
            e.close();
            face.op(e, Path.Op.UNION);
        }

        // A soft shadow under the head, on the glass.
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(alpha(color(c, R.color.quick_bg), 0.45f));
        p.setMaskFilter(new BlurMaskFilter(u * 0.08f, BlurMaskFilter.Blur.NORMAL));
        Path shadow = new Path(face);
        shadow.offset(0, u * 0.05f);
        cv.drawPath(shadow, p);
        p.setMaskFilter(null);
        p.setColor(Color.BLACK); // opaque, so the shader's own alphas hold

        p.setShader(new RadialGradient(f.x(-0.18f), f.y(-0.30f), u * 1.25f,
            new int[] { furLight, fur, furShade }, new float[] { 0f, 0.55f, 1f }, Shader.TileMode.CLAMP));
        cv.drawPath(face, p);
        p.setShader(null);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setStrokeWidth(Math.max(0.5f * dp, u * 0.025f));
        p.setColor(alpha(line, 0.35f));
        cv.drawPath(face, p);
        p.setStyle(Paint.Style.FILL);

        // The insides of the ears.
        for (int side = -1; side <= 1; side += 2) {
            Path e = new Path();
            e.moveTo(f.x(side * 0.64f), f.y(-0.30f));
            e.lineTo(f.x(side * 0.62f), f.y(-0.66f));
            e.quadTo(f.x(side * 0.61f), f.y(-0.75f), f.x(side * 0.53f), f.y(-0.70f));
            e.lineTo(f.x(side * 0.30f), f.y(-0.46f));
            e.close();
            p.setShader(new LinearGradient(0, f.y(-0.72f), 0, f.y(-0.30f), alpha(ear, 0.85f), alpha(fur, 0.6f), Shader.TileMode.CLAMP));
            cv.drawPath(e, p);
        }
        p.setShader(null);

        // The rainbow infinity over the eyes, with a soft shadow under it.
        Path mask = lemniscate(cx, f.y(-0.06f), 0.60f * u, 0.22f * u);
        Paint ms = new Paint(Paint.ANTI_ALIAS_FLAG);
        ms.setStyle(Paint.Style.STROKE);
        ms.setStrokeJoin(Paint.Join.ROUND);
        ms.setStrokeWidth(u * 0.17f);
        ms.setColor(alpha(line, 0.35f));
        ms.setMaskFilter(new BlurMaskFilter(u * 0.05f, BlurMaskFilter.Blur.NORMAL));
        Path maskShadow = new Path(mask);
        maskShadow.offset(0, u * 0.035f);
        cv.drawPath(maskShadow, ms);
        ms.setMaskFilter(null);
        ms.setColor(Color.BLACK);
        int[] col = bands(c);
        ms.setShader(new LinearGradient(cx - 0.66f * u, 0, cx + 0.66f * u, 0, col, null, Shader.TileMode.CLAMP));
        cv.drawPath(mask, ms);
        ms.setShader(null);
        ms.setStrokeWidth(u * 0.035f);
        ms.setColor(alpha(furLight, 0.35f));
        cv.drawPath(mask, ms);

        // The nose, the smile, the whiskers.
        Path n = new Path();
        n.moveTo(f.x(-0.075f), f.y(0.235f));
        n.lineTo(f.x(0.075f), f.y(0.235f));
        n.lineTo(f.x(0), f.y(0.31f));
        n.close();
        Paint np = new Paint(Paint.ANTI_ALIAS_FLAG);
        np.setStyle(Paint.Style.FILL_AND_STROKE);
        np.setStrokeJoin(Paint.Join.ROUND);
        np.setStrokeWidth(u * 0.04f);
        np.setColor(nose);
        cv.drawPath(n, np);
        Paint lp = new Paint(Paint.ANTI_ALIAS_FLAG);
        lp.setStyle(Paint.Style.STROKE);
        lp.setStrokeCap(Paint.Cap.ROUND);
        lp.setStrokeJoin(Paint.Join.ROUND);
        lp.setStrokeWidth(Math.max(0.7f * dp, u * 0.04f));
        lp.setColor(alpha(line, 0.9f));
        Path mouth = new Path();
        mouth.moveTo(f.x(0), f.y(0.31f));
        mouth.lineTo(f.x(0), f.y(0.36f));
        mouth.cubicTo(f.x(-0.02f), f.y(0.44f), f.x(-0.15f), f.y(0.45f), f.x(-0.18f), f.y(0.37f));
        mouth.moveTo(f.x(0), f.y(0.36f));
        mouth.cubicTo(f.x(0.02f), f.y(0.44f), f.x(0.15f), f.y(0.45f), f.x(0.18f), f.y(0.37f));
        cv.drawPath(mouth, lp);
        lp.setStrokeWidth(Math.max(0.6f * dp, u * 0.022f));
        lp.setColor(alpha(furShade, 0.9f));
        float[][] whiskers = { { 0.50f, 0.17f, 1.02f, 0.08f }, { 0.52f, 0.25f, 1.06f, 0.26f }, { 0.50f, 0.33f, 1.00f, 0.44f } };
        for (float[] k : whiskers) {
            for (int side = -1; side <= 1; side += 2) {
                cv.drawLine(f.x(side * k[0]), f.y(k[1]), f.x(side * k[2]), f.y(k[3]), lp);
            }
        }
    }

    /** The sign's curve (the same as the widget's own) in a box of half-width hw and half-height hh about (cx, cy). */
    static Path lemniscate(float cx, float cy, float hw, float hh) {
        Mapper m = new Mapper(cx - hw, cy - hh, 2 * hw / (U1 - U0), 2 * hh / (V1 - V0));
        Path p = m.leftLoop();
        p.addPath(m.rightLoop());
        return p;
    }

    /** Units of a face to pixels. */
    private static final class Pt {
        final float cx, cy, u;
        Pt(float cx, float cy, float u) { this.cx = cx; this.cy = cy; this.u = u; }
        float x(float v) { return cx + v * u; }
        float y(float v) { return cy + v * u; }
    }

    // ---- Words ----

    private static TextPaint textPaint(Context c, float size, int colorId, boolean medium, float dp) {
        TextPaint tp = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        tp.setTextSize(size);
        tp.setColor(color(c, colorId));
        tp.setTypeface(Typeface.create(medium ? "sans-serif-medium" : "sans-serif", Typeface.NORMAL));
        tp.setTextAlign(Paint.Align.CENTER);
        // A soft dark shadow, so the words hold over the ribbon and any wallpaper.
        tp.setShadowLayer(2.5f * dp, 0, 0.8f * dp, alpha(color(c, R.color.quick_bg), 0.85f));
        return tp;
    }

    /** One line: smaller until it fits (not below `min`), then cut with "…". Leaves the paint at the size used. */
    static String fit(TextPaint tp, String text, float width, float max, float min) {
        if (text == null) return "";
        float size = max;
        tp.setTextSize(size);
        while (tp.measureText(text) > width && size > min) {
            size = Math.max(min, size - 0.5f);
            tp.setTextSize(size);
        }
        if (tp.measureText(text) <= width) return text;
        return TextUtils.ellipsize(text, tp, width, TextUtils.TruncateAt.END).toString();
    }

    /** One line if it fits (a little smaller if need be), else two (split at the space nearest the middle). Leaves the paint at the size to use. */
    static String[] wrap(TextPaint tp, String text, float width, float max, float min) {
        if (text == null) return new String[] { "" };
        tp.setTextSize(Math.max(min, max * 0.85f));
        if (tp.measureText(text) <= width || text.indexOf(' ') < 0) {
            fit(tp, text, width, max, min);
            return new String[] { text };
        }
        int mid = text.length() / 2, best = -1;
        for (int i = 0; i < text.length(); i++) {
            if (text.charAt(i) == ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
        }
        String a = text.substring(0, best), b = text.substring(best + 1);
        float size = max;
        tp.setTextSize(size);
        while ((tp.measureText(a) > width || tp.measureText(b) > width) && size > min) {
            size = Math.max(min, size - 0.5f);
            tp.setTextSize(size);
        }
        return new String[] { a, b };
    }

    private static void drawCentred(Canvas cv, TextPaint tp, String text, float cx, float top, float lineH) {
        tp.setTextAlign(Paint.Align.CENTER);
        drawLine(cv, tp, text, cx, top, lineH);
    }

    private static void drawLine(Canvas cv, TextPaint tp, String text, float x, float top, float lineH) {
        Paint.FontMetrics fm = tp.getFontMetrics();
        float baseline = top + (lineH - (fm.descent - fm.ascent)) / 2 - fm.ascent;
        cv.drawText(text, x, baseline, tp);
    }

    private static float clamp(float v, float lo, float hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    /** The sign's units to the bitmap's pixels, and its two loops as paths. */
    private static final class Mapper {
        final float ix, iy, sx, sy;
        Mapper(float ix, float iy, float sx, float sy) { this.ix = ix; this.iy = iy; this.sx = sx; this.sy = sy; }
        float x(float u) { return ix + (u - U0) * sx; }
        float y(float v) { return iy + (v - V0) * sy; }

        private void cubic(Path p, float... k) { p.cubicTo(x(k[0]), y(k[1]), x(k[2]), y(k[3]), x(k[4]), y(k[5])); }

        // The loops cross at (60, 33), the band passing through diagonally, as a lemniscate does.
        Path leftLoop() {
            Path p = new Path();
            p.moveTo(x(60), y(33));
            cubic(p, 52, 22, 46, 4, 31, 4);
            cubic(p, 15, 4, 2, 16, 2, 33);
            cubic(p, 2, 50, 15, 62, 31, 62);
            cubic(p, 46, 62, 52, 44, 60, 33);
            p.close();
            return p;
        }

        Path rightLoop() {
            Path p = new Path();
            p.moveTo(x(60), y(33));
            cubic(p, 68, 22, 74, 4, 89, 4);
            cubic(p, 105, 4, 118, 16, 118, 33);
            cubic(p, 118, 50, 105, 62, 89, 62);
            cubic(p, 74, 62, 68, 44, 60, 33);
            p.close();
            return p;
        }
    }
}
