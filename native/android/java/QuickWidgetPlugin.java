package __PACKAGE__;

// The app's own small plugin for the home-screen widget: the app hands it the
// language it shows and the last chapter opened (src/lib/quickWidget.ts); it
// keeps them in the app's private storage (SharedPreferences "quick_widget")
// and redraws the widget. clear() forgets them ("Delete all data").
// Nothing leaves the phone. Registered in MainActivity by
// scripts/android-native.mjs.

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "QuickWidget")
public class QuickWidgetPlugin extends Plugin {

    static final String PREFS = "quick_widget";
    static final String LANG = "lang";
    static final String CHAPTER = "chapter";
    static final String TITLE_EL = "title_el";
    static final String TITLE_EN = "title_en";

    private static String title(PluginCall call, String key) {
        String t = call.getString(key, "");
        if (t == null) return "";
        t = t.replaceAll("[\\p{Cntrl}]", " ").trim();
        return t.length() > 60 ? t.substring(0, 60) : t;
    }

    @PluginMethod
    public void update(PluginCall call) {
        String lang = "en".equals(call.getString("lang")) ? "en" : "el";
        Integer chapter = call.getInt("chapter", 0);
        int n = chapter == null ? 0 : chapter;
        // The cat opens /chapters/<n> (the app resumes the page): a number, nothing else.
        String path = call.getString("path", "");
        if (n < 1 || n > 99 || (path != null && !path.isEmpty() && !path.equals("/chapters/" + n))) n = 0;
        Context context = getContext();
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString(LANG, lang)
            .putInt(CHAPTER, n)
            .putString(TITLE_EL, n > 0 ? title(call, "titleEl") : "")
            .putString(TITLE_EN, n > 0 ? title(call, "titleEn") : "")
            .apply();
        QuickAccessWidget.refreshAll(context);
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        Context context = getContext();
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply();
        QuickAccessWidget.refreshAll(context);
        call.resolve();
    }

    /** What the widget shows from the app (the defaults before the app has said anything). */
    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
