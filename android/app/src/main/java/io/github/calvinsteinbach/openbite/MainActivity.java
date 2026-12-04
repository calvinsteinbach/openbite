package io.github.calvinsteinbach.openbite;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanner;
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * OpenBite: zeigt die Oberfläche aus app/src/main/assets an.
 * Alle Daten bleiben im privaten App-Speicher. Ins Internet gehen nur Anfragen an Open Food Facts.
 */
public class MainActivity extends Activity {
    /** Maßstab der Oberfläche (1 = wie iPhone-Version). 0,88 wirkt auf Android-Handys übersichtlicher. */
    static final float UI_SCALE = 0.88f;

    private static final String HOST = "appassets.androidplatform.net";
    private static final int REQ_FILE = 1, REQ_CAMERA = 2;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingCamera;
    private String insetsJs = "";
    private final ExecutorService net = Executors.newFixedThreadPool(2);
    private File storeDir;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        BuildConfigVersion.init(this);
        storeDir = new File(getFilesDir(), "store");
        storeDir.mkdirs();
        forceGerman();
        web = new WebView(this);
        forceGerman(); // ältere WebViews setzen die Sprache beim ersten Start zurück
        web.setBackgroundColor(Color.TRANSPARENT);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false); // Kamera-Vorschau (Ausweichlösung)
        s.setTextZoom(100);
        // Oberfläche etwas kleiner darstellen (Seitenmaßstab aus dem Viewport-Tag in index.html, siehe build_android_assets.py)
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setSupportZoom(false);

        // Eigene Dateien unter fester https-Adresse, Wurzel "/" = assets/
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return loader.shouldInterceptRequest(req.getUrl());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                applyInsets();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost())) return false;
                // Links (z. B. Quellenangaben) im Browser öffnen
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(pick, REQ_FILE);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }

            @Override
            public void onPermissionRequest(PermissionRequest req) {
                // Nur die Kamera für die eigene Oberfläche freigeben (Ausweich-Scanner)
                boolean camOnly = true;
                for (String r : req.getResources()) if (!PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) camOnly = false;
                if (!camOnly || !HOST.equals(req.getOrigin().getHost())) { req.deny(); return; }
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                    req.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                } else {
                    pendingCamera = req;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
                }
            }
        });

        web.addJavascriptInterface(new Bridge(), "OpenBiteNative");
        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        setContentView(root);
        setupFullscreen(root);

        if (state == null || web.restoreState(state) == null) {
            web.loadUrl("https://" + HOST + "/index.html");
        }
    }

    @SuppressWarnings("deprecation")
    private void forceGerman() {
        Locale.setDefault(Locale.GERMANY);
        android.content.res.Configuration c = getResources().getConfiguration();
        if (!Locale.GERMANY.equals(c.getLocales().get(0))) {
            c.setLocale(Locale.GERMANY);
            getResources().updateConfiguration(c, getResources().getDisplayMetrics());
        }
    }

    /* ---------- Vollbild: Inhalt unter Status- und Navigationsleiste ---------- */
    @SuppressWarnings("deprecation")
    private void setupFullscreen(View root) {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            if (!isNight()) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            root.setSystemUiVisibility(f);
        }
        root.setOnApplyWindowInsetsListener((v, ins) -> {
            int top, bottom, left, right, ime;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets b = ins.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = b.top; bottom = b.bottom; left = b.left; right = b.right;
                ime = ins.getInsets(WindowInsets.Type.ime()).bottom;
            } else {
                top = ins.getSystemWindowInsetTop(); left = ins.getSystemWindowInsetLeft(); right = ins.getSystemWindowInsetRight();
                bottom = ins.getStableInsetBottom();
                ime = Math.max(0, ins.getSystemWindowInsetBottom() - bottom);
            }
            v.setPadding(left, 0, right, ime);
            float d = getResources().getDisplayMetrics().density * UI_SCALE;
            insetsJs = "if(document.documentElement){document.documentElement.style.setProperty('--sat','" + (top / d) + "px');"
                    + "document.documentElement.style.setProperty('--sab','" + (ime > 0 ? 0 : bottom / d) + "px');}";
            applyInsets();
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : ins.consumeSystemWindowInsets();
        });
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(isNight() ? 0 : light, light);
            }
        }
    }

    private boolean isNight() {
        return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
                == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    private void applyInsets() {
        if (web != null && !insetsJs.isEmpty()) web.evaluateJavascript(insetsJs, null);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode == REQ_CAMERA && pendingCamera != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                pendingCamera.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pendingCamera.deny();
            pendingCamera = null;
        }
    }

    @Override
    public void onBackPressed() {
        // Zurück schließt zuerst offene Fenster in der Oberfläche (Hinzufügen, Kopieren)
        web.evaluateJavascript("(function(){var s=['#sheet','#copySheet','#sportSheet'];for(var i=0;i<s.length;i++){var e=document.querySelector(s[i]);"
                + "if(e&&!e.hidden){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return 1}}return 0})()", r -> {
            if (!"1".equals(r)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onDestroy() {
        net.shutdownNow();
        super.onDestroy();
    }

    /* ---------- Hilfen ---------- */
    private File keyFile(String key) {
        try {
            return new File(storeDir, URLEncoder.encode(key, "UTF-8") + ".json");
        } catch (Exception e) {
            return new File(storeDir, "invalid.json");
        }
    }

    private static String readAll(InputStream in, int max) throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n, total = 0;
        while ((n = in.read(buf)) > 0) {
            total += n;
            if (total > max) throw new Exception("zu groß");
            o.write(buf, 0, n);
        }
        return o.toString("UTF-8");
    }

    private void callback(int id, int status, String body) {
        String js = "window.__obCb&&window.__obCb(" + id + "," + status + "," + JSONObject.quote(body == null ? "" : body) + ")";
        runOnUiThread(() -> web.evaluateJavascript(js, null));
    }

    private static boolean offHost(String url) {
        try {
            URL u = new URL(url);
            String h = u.getHost();
            return "https".equals(u.getProtocol()) && (h.equals("openfoodfacts.org") || h.endsWith(".openfoodfacts.org"));
        } catch (Exception e) {
            return false;
        }
    }

    /** Schnittstelle für local.js */
    private class Bridge {
        @JavascriptInterface
        public String version() {
            return BuildConfigVersion.NAME;
        }

        @JavascriptInterface
        public String get(String key) {
            File f = keyFile(key);
            if (!f.exists()) return "";
            try (FileInputStream in = new FileInputStream(f)) {
                return readAll(in, 20_000_000);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void set(String key, String value) {
            File f = keyFile(key), tmp = new File(storeDir, f.getName() + ".tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) {
                o.write(value.getBytes(StandardCharsets.UTF_8));
                o.getFD().sync();
            } catch (Exception e) {
                return;
            }
            tmp.renameTo(f); // atomar: nie halb geschriebene Dateien
        }

        @JavascriptInterface
        public String keys(String prefix) {
            JSONArray a = new JSONArray();
            File[] files = storeDir.listFiles();
            if (files != null) for (File f : files) {
                String n = f.getName();
                if (!n.endsWith(".json")) continue;
                try {
                    String k = URLDecoder.decode(n.substring(0, n.length() - 5), "UTF-8");
                    if (k.startsWith(prefix)) a.put(k);
                } catch (Exception ignored) { }
            }
            return a.toString();
        }

        /** Holt eine Adresse von Open Food Facts. Antwort kommt über window.__obCb(id, status, text). */
        @JavascriptInterface
        public void httpGet(final int id, final String url) {
            if (!offHost(url)) { callback(id, 0, ""); return; }
            net.execute(() -> {
                HttpURLConnection c = null;
                try {
                    c = (HttpURLConnection) new URL(url).openConnection();
                    c.setConnectTimeout(12000);
                    c.setReadTimeout(15000);
                    c.setRequestProperty("User-Agent", "OpenBite/" + BuildConfigVersion.NAME + " (Android; Calvin Steinbach)");
                    c.setRequestProperty("Accept", "application/json");
                    int st = c.getResponseCode();
                    InputStream in = st >= 400 ? c.getErrorStream() : c.getInputStream();
                    String body = in == null ? "" : readAll(in, 4_000_000);
                    callback(id, st, body);
                } catch (Exception e) {
                    callback(id, 0, "");
                } finally {
                    if (c != null) c.disconnect();
                }
            });
        }

        /** Google-Barcode-Scanner. Status 1 = Code, 2 = abgebrochen, 0 = nicht verfügbar. */
        @JavascriptInterface
        public void scan(final int id) {
            runOnUiThread(() -> {
                try {
                    GmsBarcodeScannerOptions opt = new GmsBarcodeScannerOptions.Builder()
                            .setBarcodeFormats(Barcode.FORMAT_EAN_13, Barcode.FORMAT_EAN_8, Barcode.FORMAT_UPC_A, Barcode.FORMAT_UPC_E)
                            .enableAutoZoom()
                            .build();
                    GmsBarcodeScanner sc = GmsBarcodeScanning.getClient(MainActivity.this, opt);
                    sc.startScan()
                            .addOnSuccessListener(b -> callback(id, 1, b.getRawValue()))
                            .addOnCanceledListener(() -> callback(id, 2, ""))
                            .addOnFailureListener(e -> callback(id, 0, ""));
                } catch (Exception e) {
                    callback(id, 0, "");
                }
            });
        }

        /** Speichert eine Datei im Ordner „Download“. Rückgabe = Meldung für die Oberfläche. */
        @JavascriptInterface
        public String saveFile(String name, String mime, String text) {
            try {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, name.replaceAll("[\\\\/:*?\"<>|]", "_"));
                cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (uri == null) return "Speichern fehlgeschlagen";
                try (OutputStream o = getContentResolver().openOutputStream(uri)) {
                    o.write(text.getBytes(StandardCharsets.UTF_8));
                }
                return "Sicherung in „Download“ gespeichert";
            } catch (Exception e) {
                return "Speichern fehlgeschlagen";
            }
        }
    }
}
