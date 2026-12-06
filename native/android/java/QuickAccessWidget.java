package __PACKAGE__;

// The home-screen widget: three buttons, SOS · Small dose · Axis 1′, each
// opening the app at its page. The layout is res/layout/quick_widget.xml; the
// pages are the same as the long-press shortcuts' (res/xml/shortcuts.xml).
//
// A button opens the app with the site's address of the page, without /el or
// /en: the app shows it in the language the person chose (src/lib/launchLink.ts),
// whether it was closed (cold start) or in the background (brought to the
// front: the activity is singleTask). Nothing is sent anywhere, and the widget
// never refreshes itself: it only opens the app.
//
// Copied into the generated Android project, with __PACKAGE__ filled in, by
// scripts/android-native.mjs (the Android workflow).

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

public class QuickAccessWidget extends AppWidgetProvider {

    private static final String SITE = "https://neurodivergent-mindfulness.org";

    static final String SOS = "/practice/breath/sos-breath";
    static final String SMALL_DOSE = "/practice/microdoses";
    static final String AXIS_MINUTE = "/practice/body/axis-pause";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] widgetIds) {
        for (int id : widgetIds) {
            manager.updateAppWidget(id, views(context));
        }
    }

    private static RemoteViews views(Context context) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.quick_widget);
        views.setOnClickPendingIntent(R.id.quick_sos, open(context, 1, SOS));
        views.setOnClickPendingIntent(R.id.quick_dose, open(context, 2, SMALL_DOSE));
        views.setOnClickPendingIntent(R.id.quick_axis, open(context, 3, AXIS_MINUTE));
        return views;
    }

    /** The app's own activity, with the page's address (each button its own request code). */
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
