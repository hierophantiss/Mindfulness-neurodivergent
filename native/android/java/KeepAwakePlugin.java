package __PACKAGE__;

// The screen stays on while a practice runs (src/lib/keepAwake.ts): the
// page calls keepAwake() when a practice starts and allowSleep() when it
// pauses, ends or is left. Android's web view may not have the browser's
// Screen Wake Lock, so the app does it here: FLAG_KEEP_SCREEN_ON on the app's
// own window, which needs no permission and lasts only while the window is
// shown. Cleared when the app goes to the background or closes, and set again
// on return if the practice still runs.
//
// Copied into the generated Android project, with __PACKAGE__ filled in, and
// registered in MainActivity, by scripts/android-native.mjs (the Android workflow).

import android.app.Activity;
import android.view.Window;
import android.view.WindowManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "KeepAwake")
public class KeepAwakePlugin extends Plugin {

    /** What the page asked for last. */
    private volatile boolean wanted = false;

    @PluginMethod
    public void keepAwake(PluginCall call) {
        wanted = true;
        apply(call);
    }

    @PluginMethod
    public void allowSleep(PluginCall call) {
        wanted = false;
        apply(call);
    }

    /** On the UI thread, as the window's flags must be. */
    private void apply(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }
        activity.runOnUiThread(() -> {
            setFlag(wanted);
            call.resolve();
        });
    }

    private void setFlag(boolean on) {
        Activity activity = getActivity();
        Window window = activity == null ? null : activity.getWindow();
        if (window == null) return;
        if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    // The lifecycle calls come on the UI thread.

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        setFlag(false);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (wanted) setFlag(true);
    }

    @Override
    protected void handleOnDestroy() {
        wanted = false;
        setFlag(false);
        super.handleOnDestroy();
    }
}
