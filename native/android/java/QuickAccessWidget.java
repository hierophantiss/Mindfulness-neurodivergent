package __PACKAGE__;

// The home-screen widget: the rainbow infinity sign (WidgetArt.java draws it).
//   left loop  — the time: the phase of the day with the sun on its arc by
//                day, the Moon's phase and lit share by night (SkyClock.java,
//                the app's own hours) → opens Home, where the same sky is;
//   right loop — Small dose → the list of small doses;
//   the middle — the guide cat in its glass medallion, «Πώς είσαι;» under it:
//                a tap opens Home at «Πώς νιώθεις τώρα;» (the check-in, in
//                view and focused: /?open=checkin, src/lib/launchLink.ts).
//                One switch, CAT_OPENS_CHECKIN, turns it back to the last
//                chapter opened (the app hands it over: QuickWidgetPlugin.java,
//                «Κεφ. 3 · Προσοχή» under the cat, opening where the person
//                left off; before any chapter, the cat's sheet).
// In the language chosen in the app (else the phone's).
//
// A tap opens the app with the site's address of the page, without /el or
// /en (src/lib/launchLink.ts routes it), whether the app was closed or in the
// background (the activity is singleTask). Nothing is sent anywhere.
//
// Redrawn on the hour at night and on the half hour by day, with an inexact
// alarm on the wall clock that does not wake the phone (AlarmManager.RTC: no
// permission, it waits for the phone to be awake anyway), when the clock or
// time zone or language changes, and when the app says so. updatePeriodMillis
// (quick_widget_info.xml, hourly) is the fallback if an alarm is ever lost.
//
// Copied into the generated Android project, with __PACKAGE__ filled in, by
// scripts/android-native.mjs (the Android workflow).

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.content.res.Resources;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.widget.RemoteViews;
import java.util.Locale;
import java.util.TimeZone;

public class QuickAccessWidget extends AppWidgetProvider {

    private static final String SITE = "https://neurodivergent-mindfulness.org";

    static final String HOME = "/";
    static final String SMALL_DOSE = "/practice/microdoses";
    static final String CAT_SHEET = "/?open=cat";
    static final String CHAPTER = "/chapters/";
    static final String CHECKIN = "/?open=checkin";

    /**
     * What the cat in the middle opens. true: Home's «Πώς νιώθεις τώρα;»
     * («Πώς είσαι;» under the cat). false: the last chapter opened, where the
     * person left off (as before 12/2026; before any chapter, the cat's sheet).
     */
    static final boolean CAT_OPENS_CHECKIN = true;

    private static final String TICK = ".QUICK_WIDGET_TICK";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] widgetIds) {
        for (int id : widgetIds) draw(context, manager, id);
        schedule(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        draw(context, manager, id);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if ((context.getPackageName() + TICK).equals(action)
            || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
            || Intent.ACTION_LOCALE_CHANGED.equals(action)) {
            refreshAll(context);
            return;
        }
        super.onReceive(context, intent);
    }

    @Override
    public void onDisabled(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        if (alarms != null) alarms.cancel(tick(context));
    }

    /** Every widget of this app, drawn again now (the app's plugin calls this too). */
    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, QuickAccessWidget.class));
        for (int id : ids) draw(context, manager, id);
        if (ids.length > 0) schedule(context);
    }

    private static PendingIntent tick(Context context) {
        Intent intent = new Intent(context, QuickAccessWidget.class).setAction(context.getPackageName() + TICK);
        return PendingIntent.getBroadcast(context, 20, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** The next redraw: inexact, on the wall clock, never waking the phone. */
    private static void schedule(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        if (alarms == null) return;
        alarms.set(AlarmManager.RTC, SkyClock.nextRedraw(System.currentTimeMillis(), TimeZone.getDefault()), tick(context));
    }

    /** The app's language (from the app), else the phone's. */
    private static String language(SharedPreferences prefs) {
        String lang = prefs.getString(QuickWidgetPlugin.LANG, null);
        if ("el".equals(lang) || "en".equals(lang)) return lang;
        return "el".equals(Locale.getDefault().getLanguage()) ? "el" : "en";
    }

    private static Resources resources(Context context, String lang) {
        Configuration conf = new Configuration(context.getResources().getConfiguration());
        conf.setLocale(new Locale(lang));
        return context.createConfigurationContext(conf).getResources();
    }

    private static final int[] DAY_NAMES = {
        R.string.quick_day_dawn, R.string.quick_day_morning, R.string.quick_day_noon,
        R.string.quick_day_afternoon, R.string.quick_day_dusk,
    };
    private static final int[] MOON_NAMES = {
        R.string.quick_moon_new, R.string.quick_moon_waxing_crescent, R.string.quick_moon_first_quarter,
        R.string.quick_moon_waxing_gibbous, R.string.quick_moon_full, R.string.quick_moon_waning_gibbous,
        R.string.quick_moon_last_quarter, R.string.quick_moon_waning_crescent,
    };

    /** The widget's size in dp, as the launcher gives it (portrait: the narrow width and the tall height). */
    private static int[] sizeDp(Context context, AppWidgetManager manager, int id) {
        Bundle o = manager.getAppWidgetOptions(id);
        boolean landscape = context.getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        int w = o.getInt(landscape ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        int h = o.getInt(landscape ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (w <= 0) w = 320;
        if (h <= 0) h = 140;
        return new int[] { w, h };
    }

    static void draw(Context context, AppWidgetManager manager, int id) {
        SharedPreferences prefs = QuickWidgetPlugin.prefs(context);
        String lang = language(prefs);
        Resources res = resources(context, lang);

        long now = System.currentTimeMillis();
        double hour = SkyClock.localHour(now, TimeZone.getDefault());
        WidgetArt.Scene s = new WidgetArt.Scene();
        s.hour = hour;
        s.night = SkyClock.isNight(hour);
        s.elongation = SkyClock.moonElongation(now);
        String timeSaid;
        if (s.night) {
            int percent = (int) Math.round(SkyClock.moonIllumination(s.elongation) * 100);
            s.timeTitle = res.getString(MOON_NAMES[SkyClock.moonPhaseIndex(s.elongation)]);
            s.timeSub = res.getString(R.string.quick_moon_lit, percent);
            timeSaid = res.getString(R.string.quick_time_night_description, s.timeTitle, percent);
        } else {
            s.timeTitle = res.getString(DAY_NAMES[SkyClock.dayPhase(hour)]);
            s.timeSub = "";
            timeSaid = res.getString(R.string.quick_time_day_description, s.timeTitle);
        }
        s.doseLabel = res.getString(R.string.quick_dose_short);

        int chapter = prefs.getInt(QuickWidgetPlugin.CHAPTER, 0);
        String title = prefs.getString("en".equals(lang) ? QuickWidgetPlugin.TITLE_EN : QuickWidgetPlugin.TITLE_EL, "");
        String catPath, catSaid;
        if (CAT_OPENS_CHECKIN) {
            s.catLine1 = res.getString(R.string.quick_cat_ask);
            s.catLine2 = "";
            catPath = CHECKIN;
            catSaid = res.getString(R.string.quick_cat_ask_description);
        } else if (chapter > 0 && chapter < 100) {
            s.catLine1 = res.getString(R.string.quick_cat_chapter, chapter);
            s.catLine2 = title == null ? "" : title;
            catPath = CHAPTER + chapter;
            catSaid = res.getString(R.string.quick_cat_chapter_description, chapter, s.catLine2);
        } else {
            s.catLine1 = res.getString(R.string.quick_cat_ask);
            s.catLine2 = "";
            catPath = CAT_SHEET;
            catSaid = res.getString(R.string.quick_cat_sheet_description);
        }

        int[] dp = sizeDp(context, manager, id);
        float density = context.getResources().getDisplayMetrics().density;
        // At most about 2.5 MB of picture (RemoteViews carry it to the launcher,
        // far under Android's limit for a widget's pictures), never above 3× and
        // never for more than a large widget's size: one picture, redrawn in place.
        float big = Math.min(1f, Math.min(600f / dp[0], 400f / dp[1]));
        float wDp = dp[0] * big, hDp = dp[1] * big;
        float scale = Math.min(density, 3f);
        while (wDp * scale * hDp * scale * 4 > 2_500_000 && scale > 1) scale -= 0.25f;
        // The card's corners as round as the launcher's own (Android 12 and later).
        float cornerDp = 20;
        if (Build.VERSION.SDK_INT >= 31) {
            cornerDp = context.getResources().getDimension(android.R.dimen.system_app_widget_background_radius) / density;
        }
        s.cornerPx = cornerDp * scale;
        Bitmap art = WidgetArt.draw(context, Math.round(wDp * scale), Math.round(hDp * scale), scale, s);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.quick_widget);
        views.setImageViewBitmap(R.id.quick_art, art);
        views.setOnClickPendingIntent(R.id.quick_time, open(context, 10, HOME));
        views.setOnClickPendingIntent(R.id.quick_cat, open(context, 11, catPath));
        views.setOnClickPendingIntent(R.id.quick_dose, open(context, 12, SMALL_DOSE));
        views.setContentDescription(R.id.quick_time, timeSaid);
        views.setContentDescription(R.id.quick_cat, catSaid);
        views.setContentDescription(R.id.quick_dose, res.getString(R.string.quick_dose_description));
        manager.updateAppWidget(id, views);
    }

    /** The app's own activity, with the page's address (each area its own request code and address). */
    private static PendingIntent open(Context context, int requestCode, String path) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SITE + path), context, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
