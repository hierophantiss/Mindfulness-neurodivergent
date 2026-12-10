// The Android app's quick access: the long-press shortcuts on its icon
// (SOS · Small dose · Axis 1′) and the home-screen widget, the rainbow
// infinity sign (the time of day or the Moon · the guide cat · Small dose);
// and the app's own small plugin that keeps the screen on while a practice
// runs (src/lib/keepAwake.ts). Their files are kept in native/android/ (text
// only: vector drawables, layouts, strings, Java classes); the Android project
// itself is made fresh on every run (`npx cap add android`), so the Android
// workflow runs this after it, and every build has them.
//
//   node scripts/android-native.mjs [android]
//
// - native/android/res/** is copied into app/src/main/res/ (a file already
//   there is never overwritten: the run stops instead), and the guide cat's
//   picture, the app's own public/cat-192.png, as drawable-nodpi/quick_cat.png
//   (copied here, in CI, never kept in native/: no binary files in the repo);
// - the Java classes (the widget's, its plugin, the keep-awake plugin) go
//   beside MainActivity, in the app's own package, and MainActivity registers
//   both plugins (QuickWidgetPlugin: the app tells the widget its language and
//   last chapter; KeepAwakePlugin: FLAG_KEEP_SCREEN_ON while a practice runs);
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
const catFile = join(main, 'res/drawable-nodpi/quick_cat.png');
if (existsSync(catFile)) fail('res/drawable-nodpi/quick_cat.png is already there');
mkdirSync(dirname(catFile), { recursive: true });
cpSync('public/cat-192.png', catFile);

// 2. The shortcuts open this app's own activity.
const shortcutsFile = join(main, 'res/xml/shortcuts.xml');
const shortcuts = readFileSync(shortcutsFile, 'utf8')
  .replaceAll('"__APP_ID__"', `"${appId}"`)
  .replaceAll('"__ACTIVITY__"', `"${activity}"`);
writeFileSync(shortcutsFile, shortcuts);

// 3. The Java classes (the widget's, its plugin, the keep-awake plugin), in the
// app's package (beside MainActivity). Their R comes from the project's
// namespace (the same as the package, as Capacitor makes it).
const namespace = gradle.match(/namespace\s*=?\s*"([^"]+)"/)?.[1] ?? pkg;
const javaFiles = readdirSync(join(src, 'java')).filter((f) => f.endsWith('.java'));
for (const f of javaFiles) {
  let code = readFileSync(join(src, 'java', f), 'utf8').replace(/^package __PACKAGE__;/m, `package ${pkg};`);
  if (namespace !== pkg && /\bR\./.test(code)) code = code.replace(/^(import )/m, `import ${namespace}.R;\n$1`);
  writeFileSync(join(dirname(activityFile), f), code);
}

// MainActivity registers the app's own plugins before the bridge starts
// (Capacitor finds only npm plugins by itself).
const plugins = ['QuickWidgetPlugin', 'KeepAwakePlugin'];
for (const p of plugins) if (!javaFiles.includes(`${p}.java`)) fail(`no ${src}/java/${p}.java`);
const activitySrc = readFileSync(activityFile, 'utf8');
const bare = /public class MainActivity extends BridgeActivity\s*\{\s*\}/;
if (!bare.test(activitySrc)) fail(`MainActivity is not the plain one Capacitor makes; register ${plugins.join(' and ')} by hand`);
writeFileSync(activityFile, activitySrc.replace(bare, `public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        // The home-screen widget's plugin (native/android/java/QuickWidgetPlugin.java).
        registerPlugin(QuickWidgetPlugin.class);
        // The screen stays on while a practice runs (native/android/java/KeepAwakePlugin.java).
        registerPlugin(KeepAwakePlugin.class);
        super.onCreate(savedInstanceState);
    }
}`));

// 4. The manifest: the shortcuts on the launcher activity, the widget in the application.
let manifest = readFileSync(manifestFile, 'utf8');
const manifestBefore = manifest;
const activityTag = /<activity\b[^>]*android:name="\.MainActivity"[^>]*>/;
if (!activityTag.test(manifest)) fail('no MainActivity in AndroidManifest.xml');
manifest = manifest.replace(activityTag, (tag) => `${tag}

            <!-- The long-press shortcuts: SOS · Small dose · Axis 1′ (native/android/). -->
            <meta-data
                android:name="android.app.shortcuts"
                android:resource="@xml/shortcuts" />`);
manifest = manifest.replace(/(\s*)<\/application>/, `

        <!-- The home-screen widget, the rainbow infinity sign (native/android/).
             Redrawn when the clock, the time zone or the language changes
             (broadcasts the system still sends to apps; no permission). -->
        <receiver
            android:name=".QuickAccessWidget"
            android:label="@string/quick_widget_label"
            android:exported="false">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
                <action android:name="android.intent.action.LOCALE_CHANGED" />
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
  ...javaFiles.map((f) => [existsSync(join(dirname(activityFile), f)), `Java class ${f}`]),
  ...plugins.map((p) => {
    const a = readFileSync(activityFile, 'utf8'), at = a.indexOf(`registerPlugin(${p}.class);`);
    return [at >= 0 && at < a.indexOf('super.onCreate'), `${p} registered in MainActivity`];
  }),
  [existsSync(catFile), 'the cat for the widget'],
  [(out.match(/<uses-permission/g) || []).length === (manifestBefore.match(/<uses-permission/g) || []).length, 'no new permission'],
];
for (const [ok, what] of checks) if (!ok) fail(`missing: ${what}`);
console.log(`android-native: shortcuts, widget, its plugin and the keep-awake plugin added (${appId}, ${activity})`);
