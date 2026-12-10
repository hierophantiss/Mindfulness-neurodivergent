// The Android app's quick access: the long-press shortcuts on its icon
// (SOS · Small dose · Axis 1′) and the home-screen widget with the same three
// buttons; and the app's own small plugin that keeps the screen on while a
// practice runs (src/lib/keepAwake.ts). Their files are kept in native/android/
// (text only: vector drawables, layouts, strings, two Java classes); the Android project itself is
// made fresh on every run (`npx cap add android`), so the Android workflow runs
// this after it, and every build has them.
//
//   node scripts/android-native.mjs [android]
//
// - native/android/res/** is copied into app/src/main/res/ (a file already
//   there is never overwritten: the run stops instead);
// - the widget's and the plugin's classes go beside MainActivity, in the app's
//   own package, and MainActivity registers the plugin;
// - the shortcuts get the app's id and activity (the test copy has its own id);
// - AndroidManifest.xml gets the shortcuts (on MainActivity) and the widget.
// Then it checks that all of it is there, or the run stops.
import { cpSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const project = process.argv[2] || 'android';
const src = 'native/android';
const main = join(project, 'app/src/main');
const manifestFile = join(main, 'AndroidManifest.xml');

const fail = (msg) => { console.error(`android-native: ${msg}`); process.exit(1); };

// The app's id (the test copy has its own), and where MainActivity lives.
const gradle = readFileSync(join(project, 'app/build.gradle'), 'utf8');
const appId = gradle.match(/applicationId\s+"([^"]+)"/)?.[1];
if (!appId) fail('no applicationId in app/build.gradle');

function find(dir, name) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { const f = find(p, name); if (f) return f; }
    else if (e === name) return p;
  }
  return null;
}
const activityFile = find(join(main, 'java'), 'MainActivity.java');
if (!activityFile) fail('no MainActivity.java');
const pkg = readFileSync(activityFile, 'utf8').match(/^package\s+([\w.]+);/m)?.[1];
if (!pkg) fail('no package in MainActivity.java');
const activity = `${pkg}.MainActivity`;

// 1. The resources, never over a file the project already has.
function copyTree(from, to) {
  for (const e of readdirSync(from)) {
    const a = join(from, e), b = join(to, e);
    if (statSync(a).isDirectory()) { copyTree(a, b); continue; }
    if (existsSync(b)) fail(`${relative(project, b)} is already there; rename ours in ${src}/`);
    mkdirSync(dirname(b), { recursive: true });
    cpSync(a, b);
  }
}
copyTree(join(src, 'res'), join(main, 'res'));

// 2. The shortcuts open this app's own activity.
const shortcutsFile = join(main, 'res/xml/shortcuts.xml');
const shortcuts = readFileSync(shortcutsFile, 'utf8')
  .replaceAll('"__APP_ID__"', `"${appId}"`)
  .replaceAll('"__ACTIVITY__"', `"${activity}"`);
writeFileSync(shortcutsFile, shortcuts);

// 3. The widget's class, in the app's package (beside MainActivity). Its R
// comes from the project's namespace (the same as the package, as Capacitor makes it).
const namespace = gradle.match(/namespace\s*=?\s*"([^"]+)"/)?.[1] ?? pkg;
let widget = readFileSync(join(src, 'java/QuickAccessWidget.java'), 'utf8')
  .replace(/^package __PACKAGE__;/m, `package ${pkg};`);
if (namespace !== pkg) widget = widget.replace(/^(import android\.app\.PendingIntent;)/m, `import ${namespace}.R;\n$1`);
writeFileSync(join(dirname(activityFile), 'QuickAccessWidget.java'), widget);

// 3b. The keep-awake plugin, beside it, registered by MainActivity before the
// bridge starts (Capacitor finds only npm plugins by itself).
const keepAwake = readFileSync(join(src, 'java/KeepAwakePlugin.java'), 'utf8')
  .replace(/^package __PACKAGE__;/m, `package ${pkg};`);
writeFileSync(join(dirname(activityFile), 'KeepAwakePlugin.java'), keepAwake);
const activitySource = readFileSync(activityFile, 'utf8');
const emptyActivity = /public class MainActivity extends BridgeActivity\s*\{\s*\}/;
if (!emptyActivity.test(activitySource)) fail('MainActivity.java is not the plain one Capacitor makes; register KeepAwakePlugin by hand');
writeFileSync(activityFile, activitySource
  .replace(/^(import com\.getcapacitor\.BridgeActivity;)/m, 'import android.os.Bundle;\n$1')
  .replace(emptyActivity, `public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // The screen stays on while a practice runs (native/android/java/KeepAwakePlugin.java).
        registerPlugin(KeepAwakePlugin.class);
        super.onCreate(savedInstanceState);
    }
}`));

// 4. The manifest: the shortcuts on the launcher activity, the widget in the application.
let manifest = readFileSync(manifestFile, 'utf8');
const activityTag = /<activity\b[^>]*android:name="\.MainActivity"[^>]*>/;
if (!activityTag.test(manifest)) fail('no MainActivity in AndroidManifest.xml');
manifest = manifest.replace(activityTag, (tag) => `${tag}

            <!-- The long-press shortcuts: SOS · Small dose · Axis 1′ (native/android/). -->
            <meta-data
                android:name="android.app.shortcuts"
                android:resource="@xml/shortcuts" />`);
manifest = manifest.replace(/(\s*)<\/application>/, `

        <!-- The home-screen widget: the same three buttons (native/android/). -->
        <receiver
            android:name=".QuickAccessWidget"
            android:label="@string/quick_widget_label"
            android:exported="false">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/quick_widget_info" />
        </receiver>
$1</application>`);
writeFileSync(manifestFile, manifest);

// 5. All of it is there.
const out = readFileSync(manifestFile, 'utf8');
const checks = [
  [/<activity\b[^>]*\.MainActivity[\s\S]*?android\.app\.shortcuts[\s\S]*?<\/activity>/.test(out), 'shortcuts meta-data on MainActivity'],
  [out.includes('android:name=".QuickAccessWidget"') && out.includes('@xml/quick_widget_info'), 'widget receiver'],
  [out.includes('android:allowBackup="false"') || !out.includes('android:allowBackup="true"'), 'allowBackup left as it was'],
  [!/__APP_ID__|__ACTIVITY__/.test(readFileSync(shortcutsFile, 'utf8').replace(/<!--[\s\S]*?-->/g, '')), 'shortcuts filled in'],
  [existsSync(join(dirname(activityFile), 'QuickAccessWidget.java')), 'widget class'],
  [existsSync(join(dirname(activityFile), 'KeepAwakePlugin.java')), 'keep-awake plugin class'],
  [/registerPlugin\(KeepAwakePlugin\.class\);\s*super\.onCreate/.test(readFileSync(activityFile, 'utf8')), 'keep-awake plugin registered in MainActivity'],
];
for (const [ok, what] of checks) if (!ok) fail(`missing: ${what}`);
console.log(`android-native: shortcuts, widget and keep-awake plugin added (${appId}, ${activity})`);
