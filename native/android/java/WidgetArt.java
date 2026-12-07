package __PACKAGE__;

// The widget's picture: the rainbow infinity sign (the neurodiversity
// lemniscate, as the app's sign: src/components/Companion.tsx InfinitySVG),
// a thick band in the app's rainbow (--sign-rainbow-1…5) with a dark, calm
// fill in each loop, and nothing outside it (the launcher's wallpaper shows
// through). In the left loop the time: the sun on its arc by day, the Moon in
// its phase by night; in the right loop Small dose; where the loops cross,
// the guide cat with the last chapter, or «Πώς νιώθεις;».
//
// Drawn whole into one Bitmap at the widget's size and the screen's density,
// so it is sharp and the parts sit exactly where the touch areas are
// (layout/quick_widget.xml: 3 : 2 : 3 across). The text is drawn too; each
// touch area says it in words to a screen reader.
//
// The geometry is in the units of the app's sign (120 × 66, the curve from
// x 2 to 118, y 4 to 62), stretched to the widget. The mock in the pull
// request draws the same numbers.

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.text.TextPaint;
import android.text.TextUtils;

final class WidgetArt {

    private WidgetArt() {}

    /** What the picture says. */
    static final class Scene {
        boolean night;
        double hour;         // 0–24, local
        double elongation;   // the Moon, 0–360°
        String timeTitle;    // «Πρωί» / «Φθίνων Μηνίσκος»
        String timeSub;      // «1% φωτισμένη», or "" by day
        String doseLabel;    // «Μικροδόση»
        String catLine1;     // «Κεφ. 3» or «Πώς νιώθεις;»
        String catLine2;     // «Προσοχή», or "" with no chapter
    }

    /** The widest and narrowest the sign may be drawn (width : height). */
    static final float ASPECT_MIN = 2.1f;
    static final float ASPECT_MAX = 4.2f;

    // Where things are, in the sign's own units.
    private static final float U0 = 2, U1 = 118, V0 = 4, V1 = 62;
    private static final float LEFT_CX = 28, RIGHT_CX = 92, CROSS_U = 60, CROSS_V = 33;
    private static final float CONTENT_HALF_W = 17, CONTENT_V0 = 13, CONTENT_V1 = 53;
    private static final float MEDALLION_MAX_U = 30;

    private static int color(Context c, int id) {
        return c.getColor(id);
    }

    private static int alpha(int color, float a) {
        return Color.argb(Math.round(a * 255), Color.red(color), Color.green(color), Color.blue(color));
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

    /** The light on the earth's rim at this hour (index.css --earth-rim-*): the sun's arc. */
    private static int rim(Context c, boolean night, int dayPhase) {
        if (night) return color(c, R.color.quick_rim_night);
        if (dayPhase == 0) return color(c, R.color.quick_rim_dawn);
        if (dayPhase == 4) return color(c, R.color.quick_rim_dusk);
        return color(c, R.color.quick_rim_day);
    }

    /** The box the sign is drawn in, centred, within the bounds of its aspect. */
    static RectF signBox(float w, float h, float margin) {
        float aw = w - 2 * margin, ah = h - 2 * margin;
        float sw = aw, sh = ah;
        if (aw / ah > ASPECT_MAX) sw = ah * ASPECT_MAX;
        else if (aw / ah < ASPECT_MIN) sh = aw / ASPECT_MIN;
        float x = (w - sw) / 2, y = (h - sh) / 2;
        return new RectF(x, y, x + sw, y + sh);
    }

    static Bitmap draw(Context c, int w, int h, float dp, Scene s) {
        Bitmap bmp = Bitmap.createBitmap(Math.max(1, w), Math.max(1, h), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bmp);
        // Transparent outside the sign: the bitmap starts clear.

        RectF box = signBox(w, h, 2 * dp);
        float band = Math.max(4 * dp, Math.min(9 * dp, box.height() * 0.085f));
        float inset = band / 2 + 1.5f * dp;
        final float ix = box.left + inset, iy = box.top + inset;
        final float iw = box.width() - 2 * inset, ih = box.height() - 2 * inset;
        // Sign units → pixels.
        final float sx = iw / (U1 - U0), sy = ih / (V1 - V0);
        Mapper m = new Mapper(ix, iy, sx, sy);

        Path left = m.leftLoop(), right = m.rightLoop(), whole = new Path();
        whole.addPath(left);
        whole.addPath(right);

        // 1. The loops' fill: the sky of this hour on the left, the app's dark relief on the right.
        int[] sky = skyColours(c, s.hour);
        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setShader(new LinearGradient(0, m.y(V0), 0, m.y(V1), sky, new float[] { 0f, 0.5f, 1f }, Shader.TileMode.CLAMP));
        cv.drawPath(left, fill);
        fill.setShader(new LinearGradient(0, m.y(V0), 0, m.y(V1),
            color(c, R.color.quick_relief_top), color(c, R.color.quick_relief_bottom), Shader.TileMode.CLAMP));
        cv.drawPath(right, fill);

        // 2. The band: a dark edge under it (so it holds on a light wallpaper), then the rainbow.
        Paint edge = new Paint(Paint.ANTI_ALIAS_FLAG);
        edge.setStyle(Paint.Style.STROKE);
        edge.setStrokeJoin(Paint.Join.ROUND);
        edge.setStrokeCap(Paint.Cap.ROUND);
        edge.setStrokeWidth(band + 2.5f * dp);
        edge.setColor(alpha(color(c, R.color.quick_bg), 0.55f));
        cv.drawPath(whole, edge);
        Paint rainbow = new Paint(edge);
        rainbow.setStrokeWidth(band);
        rainbow.setColor(Color.BLACK);
        rainbow.setShader(new LinearGradient(m.x(U0), 0, m.x(U1), 0, new int[] {
            color(c, R.color.quick_rainbow_1), color(c, R.color.quick_rainbow_2), color(c, R.color.quick_rainbow_3),
            color(c, R.color.quick_rainbow_4), color(c, R.color.quick_rainbow_5),
        }, null, Shader.TileMode.CLAMP));
        cv.drawPath(whole, rainbow);

        // Text sizes from the sign's height, within readable bounds.
        float titleSize = clamp(ih * 0.135f, 10.5f * dp, 15 * dp);
        float subSize = titleSize * 0.84f;
        float minSize = 8.5f * dp;

        // 3. The cat where the loops cross, on a dark medallion with its line(s) under it.
        float maxMedW = MEDALLION_MAX_U * sx;
        float cat = clamp(ih * 0.4f, 24 * dp, 54 * dp);
        cat = Math.min(cat, maxMedW - 6 * dp);
        float labelSize = clamp(titleSize * 0.8f, 9 * dp, 12 * dp);
        float pad = 4 * dp, gap = 2 * dp;
        float lineH = labelSize * 1.2f;
        float textW = maxMedW - 2 * pad;
        // The lines under the cat: «Κεφ. 3» and the chapter's name (on two
        // lines if it is long and there is room), or «Πώς νιώθεις;».
        TextPaint label = textPaint(c, labelSize, R.color.quick_ink, false);
        String[] title = { s.catLine2 == null ? "" : s.catLine2 };
        boolean hasTitle = !title[0].isEmpty();
        if (hasTitle) {
            label.setTextSize(labelSize);
            if (label.measureText(title[0]) > textW && pad + cat + gap + lineH * 3 + pad <= ih) {
                title = wrap(label, title[0], textW, labelSize, minSize);
            } else {
                title = new String[] { fit(label, title[0], textW, labelSize, minSize) };
            }
        }
        float titleLabelSize = label.getTextSize();
        int lines = 1 + (hasTitle ? title.length : 0);
        float medH = pad + cat + gap + lineH * lines + pad;
        if (medH > ih * 1.08f && lines > 1) { lines = 1; hasTitle = false; medH = pad + cat + gap + lineH + pad; }
        if (medH > ih * 1.08f) { cat = Math.max(18 * dp, ih * 1.08f - (2 * pad + gap + lineH)); medH = pad + cat + gap + lineH + pad; }
        TextPaint first = textPaint(c, labelSize, hasTitle ? R.color.quick_gold_ink : R.color.quick_ink, false);
        String l1 = fit(first, s.catLine1, textW, labelSize, minSize);
        float widest = first.measureText(l1);
        label.setTextSize(titleLabelSize);
        if (hasTitle) for (String t : title) widest = Math.max(widest, label.measureText(t));
        float medW = Math.min(Math.max(cat, widest) + 2 * pad + 2 * dp, maxMedW);
        float mcx = m.x(CROSS_U), mcy = m.y(CROSS_V);
        RectF med = new RectF(mcx - medW / 2, mcy - medH / 2, mcx + medW / 2, mcy + medH / 2);
        Paint medPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        medPaint.setColor(alpha(color(c, R.color.quick_bg), 0.94f));
        float rr = Math.min(12 * dp, Math.min(medW, medH) * 0.3f);
        cv.drawRoundRect(med, rr, rr, medPaint);
        medPaint.setStyle(Paint.Style.STROKE);
        medPaint.setStrokeWidth(1 * dp);
        medPaint.setColor(color(c, R.color.quick_relief_top));
        cv.drawRoundRect(med, rr, rr, medPaint);
        drawCat(c, cv, mcx, med.top + pad + cat / 2, cat / 2, dp);
        float ty = med.top + pad + cat + gap;
        drawCentred(cv, first, l1, mcx, ty, lineH);
        if (hasTitle) for (String t : title) { ty += lineH; drawCentred(cv, label, t, mcx, ty, lineH); }

        // 4. The loops' content, each in the room its loop has beside the medallion.
        float contentW = Math.min(CONTENT_HALF_W * 2 * sx, (med.left - m.x(U0)) - band - 4 * dp);
        RectF leftRoom = new RectF(m.x(LEFT_CX) - contentW / 2, m.y(CONTENT_V0), m.x(LEFT_CX) + contentW / 2, m.y(CONTENT_V1));
        leftRoom.right = Math.min(leftRoom.right, med.left - 3 * dp);
        RectF rightRoom = new RectF(m.x(RIGHT_CX) - contentW / 2, m.y(CONTENT_V0), m.x(RIGHT_CX) + contentW / 2, m.y(CONTENT_V1));
        rightRoom.left = Math.max(rightRoom.left, med.right + 3 * dp);

        int dayPhase = SkyClock.dayPhase(s.hour);
        Icon timeIcon = s.night
            ? (cvs, cx, cy, size) -> drawMoon(c, cvs, cx, cy, size / 2, s.elongation, dp)
            : (cvs, cx, cy, size) -> drawSunArc(c, cvs, cx, cy, size, SkyClock.sunOnArc(s.hour), rim(c, false, dayPhase), dp);
        if (s.night) drawStars(c, cv, m, dp);
        drawBlock(c, cv, leftRoom, timeIcon, s.night ? 1f : 1.6f, s.timeTitle, s.timeSub, titleSize, subSize, minSize, dp);
        Drawable drop = c.getDrawable(R.drawable.quick_glyph_dose);
        Icon doseIcon = (cvs, cx, cy, size) -> {
            if (drop == null) return;
            int half = Math.round(size / 2);
            drop.setBounds(Math.round(cx) - half, Math.round(cy) - half, Math.round(cx) + half, Math.round(cy) + half);
            drop.draw(cvs);
        };
        drawBlock(c, cv, rightRoom, doseIcon, 1f, s.doseLabel, "", titleSize, subSize, minSize, dp);
        return bmp;
    }

    private interface Icon { void draw(Canvas cv, float cx, float cy, float size); }

    /** An icon with a title (one or two lines) and a smaller line under it: stacked, or side by side when the room is wide and low. */
    private static void drawBlock(Context c, Canvas cv, RectF room, Icon icon, float iconAspect,
                                  String title, String sub, float titleSize, float subSize, float minSize, float dp) {
        boolean side = room.width() / room.height() > 1.9f;
        TextPaint tp = textPaint(c, titleSize, R.color.quick_ink, true);
        TextPaint sp = textPaint(c, subSize, R.color.quick_gold_ink, false);
        boolean hasSub = sub != null && !sub.isEmpty();
        if (!side) {
            String[] lines = wrap(tp, title, room.width(), titleSize, minSize);
            String s2 = hasSub ? fit(sp, sub, room.width(), subSize, minSize) : "";
            float lh = tp.getTextSize() * 1.18f, sh = hasSub ? sp.getTextSize() * 1.25f : 0;
            float gap = 3 * dp;
            float textH = lh * lines.length + sh;
            float iconH = Math.min(room.height() * 0.42f, room.width() * 0.6f / iconAspect);
            if (iconH + gap + textH > room.height()) iconH = Math.max(12 * dp, room.height() - gap - textH);
            float y = room.centerY() - (iconH + gap + textH) / 2;
            icon.draw(cv, room.centerX(), y + iconH / 2, iconH * iconAspect);
            y += iconH + gap;
            for (String line : lines) { drawCentred(cv, tp, line, room.centerX(), y, lh); y += lh; }
            if (hasSub) drawCentred(cv, sp, s2, room.centerX(), y, sh);
        } else {
            float iconH = Math.min(room.height() * 0.72f, room.width() * 0.26f / iconAspect);
            float iconW = iconH * iconAspect;
            float gap = 6 * dp;
            float textW = room.width() - iconW - gap;
            String[] lines = wrap(tp, title, textW, titleSize, minSize);
            String s2 = hasSub ? fit(sp, sub, textW, subSize, minSize) : "";
            float lh = tp.getTextSize() * 1.18f, sh = hasSub ? sp.getTextSize() * 1.25f : 0;
            float textH = lh * lines.length + sh;
            float widest = 0;
            for (String line : lines) widest = Math.max(widest, tp.measureText(line));
            if (hasSub) widest = Math.max(widest, sp.measureText(s2));
            float x = room.centerX() - (iconW + gap + widest) / 2;
            icon.draw(cv, x + iconW / 2, room.centerY(), iconW);
            float tx = x + iconW + gap;
            float y = room.centerY() - textH / 2;
            tp.setTextAlign(Paint.Align.LEFT);
            sp.setTextAlign(Paint.Align.LEFT);
            for (String line : lines) { drawLine(cv, tp, line, tx, y, lh); y += lh; }
            if (hasSub) drawLine(cv, sp, s2, tx, y, sh);
        }
    }

    /** The Moon in its phase: the dark disc, and its lit part as the northern hemisphere sees it (waxing: lit on the right). */
    static void drawMoon(Context c, Canvas cv, float cx, float cy, float r, double elongation, float dp) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        // A faint halo in the night rim's silver.
        p.setShader(new RadialGradient(cx, cy, r * 1.6f,
            new int[] { alpha(color(c, R.color.quick_rim_night), 0.22f), alpha(color(c, R.color.quick_rim_night), 0f) },
            new float[] { 0.55f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(cx, cy, r * 1.6f, p);
        p.setShader(null);
        p.setColor(color(c, R.color.quick_moon_dark));
        cv.drawCircle(cx, cy, r, p);
        p.setColor(color(c, R.color.quick_ink));
        cv.drawPath(litPart(cx, cy, r, elongation), p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(0.8f * dp);
        p.setColor(alpha(color(c, R.color.quick_rim_night), 0.35f));
        cv.drawCircle(cx, cy, r, p);
    }

    /**
     * The lit part of the disc: half of it (the side towards the Sun) and the
     * terminator, a half-ellipse whose width is r·|cos(elongation)|.
     */
    static Path litPart(float cx, float cy, float r, double elongation) {
        double e = ((elongation % 360) + 360) % 360;
        boolean waxing = e < 180;
        float k = (float) Math.cos(Math.toRadians(e)); // 1 new, 0 quarter, -1 full
        Path path = new Path();
        RectF disc = new RectF(cx - r, cy - r, cx + r, cy + r);
        // The bright limb: the right half while waxing, the left half while waning.
        path.arcTo(disc, -90, waxing ? 180 : -180, true);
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

    /** By day: the sun on a low arc from the morning horizon to the evening one. */
    static void drawSunArc(Context c, Canvas cv, float cx, float cy, float width, double along, int rimColour, float dp) {
        float rArc = width / 2;
        float baseY = cy + rArc * 0.45f;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setStrokeWidth(1.3f * dp);
        p.setColor(alpha(rimColour, 0.5f));
        cv.drawArc(new RectF(cx - rArc, baseY - rArc, cx + rArc, baseY + rArc), 180, 180, false, p);
        p.setColor(alpha(rimColour, 0.75f));
        cv.drawLine(cx - rArc - 3 * dp, baseY, cx + rArc + 3 * dp, baseY, p);
        double a = Math.PI * (1 - along);
        float sx = cx + (float) (rArc * Math.cos(a));
        float sy = baseY - (float) (rArc * Math.sin(a));
        float sr = Math.max(3.5f * dp, width * 0.11f);
        Paint glow = new Paint(Paint.ANTI_ALIAS_FLAG);
        int gold = color(c, R.color.quick_gold_ink);
        glow.setShader(new RadialGradient(sx, sy, sr * 2.6f, new int[] { alpha(gold, 0.45f), alpha(gold, 0f) }, null, Shader.TileMode.CLAMP));
        cv.drawCircle(sx, sy, sr * 2.6f, glow);
        Paint sun = new Paint(Paint.ANTI_ALIAS_FLAG);
        sun.setColor(gold);
        cv.drawCircle(sx, sy, sr, sun);
    }

    /** A few faint stars in the night loop, always in the same places (none under the text). */
    private static void drawStars(Context c, Canvas cv, Mapper m, float dp) {
        float[][] stars = { { 12, 14 }, { 44, 11 }, { 9, 40 }, { 47, 49 }, { 20, 55 } };
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(alpha(color(c, R.color.quick_ink), 0.45f));
        for (float[] s : stars) cv.drawCircle(m.x(s[0]), m.y(s[1]), 0.9f * dp, p);
    }

    /** The guide cat (the app's own picture, cat-192.png, copied in at build time), round, with a soft ring. */
    private static void drawCat(Context c, Canvas cv, float cx, float cy, float r, float dp) {
        Bitmap cat = BitmapFactory.decodeResource(c.getResources(), R.drawable.quick_cat);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        if (cat != null) {
            BitmapShader shader = new BitmapShader(cat, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            Matrix mx = new Matrix();
            float scale = (2 * r) / Math.min(cat.getWidth(), cat.getHeight());
            mx.setScale(scale, scale);
            mx.postTranslate(cx - cat.getWidth() * scale / 2, cy - cat.getHeight() * scale / 2);
            shader.setLocalMatrix(mx);
            p.setShader(shader);
            cv.drawCircle(cx, cy, r, p);
            p.setShader(null);
        }
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1.2f * dp);
        p.setColor(alpha(color(c, R.color.quick_ink), 0.3f));
        cv.drawCircle(cx, cy, r, p);
    }

    private static TextPaint textPaint(Context c, float size, int colorId, boolean medium) {
        TextPaint tp = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        tp.setTextSize(size);
        tp.setColor(color(c, colorId));
        tp.setTypeface(Typeface.create(medium ? "sans-serif-medium" : "sans-serif", Typeface.NORMAL));
        tp.setTextAlign(Paint.Align.CENTER);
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

    /** One line if it fits (a little smaller if need be), else two (split at the space nearest the middle), smaller if need be. */
    static String[] wrap(TextPaint tp, String text, float width, float max, float min) {
        if (text == null) return new String[] { "" };
        // One line if it fits a little smaller; two lines only for longer names.
        tp.setTextSize(Math.max(min, max * 0.85f));
        if (tp.measureText(text) <= width || text.indexOf(' ') < 0) return new String[] { fit(tp, text, width, max, min) };
        tp.setTextSize(max);
        int mid = text.length() / 2, best = -1;
        for (int i = 0; i < text.length(); i++) {
            if (text.charAt(i) == ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
        }
        String a = text.substring(0, best), b = text.substring(best + 1);
        float size = max;
        while ((tp.measureText(a) > width || tp.measureText(b) > width) && size > min) {
            size = Math.max(min, size - 0.5f);
            tp.setTextSize(size);
        }
        float used = tp.getTextSize();
        String fa = fit(tp, a, width, used, used), fb = fit(tp, b, width, used, used);
        return new String[] { fa, fb };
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
            cubic(p, 52, 22, 44, 4, 30, 4);
            cubic(p, 15, 4, 2, 16, 2, 33);
            cubic(p, 2, 50, 15, 62, 30, 62);
            cubic(p, 44, 62, 52, 44, 60, 33);
            p.close();
            return p;
        }

        Path rightLoop() {
            Path p = new Path();
            p.moveTo(x(60), y(33));
            cubic(p, 68, 22, 76, 4, 90, 4);
            cubic(p, 105, 4, 118, 16, 118, 33);
            cubic(p, 118, 50, 105, 62, 90, 62);
            cubic(p, 76, 62, 68, 44, 60, 33);
            p.close();
            return p;
        }
    }
}
