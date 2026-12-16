package com.rouhous.myexams;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.InputStream;

/**
 * جاهز للاختبارات — offline shell.
 *
 * System-bar insets are applied once at the native WebView container. This prevents
 * Android 15 edge-to-edge from leaving an oversized blank band above the web page.
 * The chat bubble and all website UI remain untouched.
 */
public class MainActivity extends Activity {

    static final String HOME = "https://myexams.rouhous.com/";
    static final String HOST = "myexams.rouhous.com";
    private static final int STATUS_BAR_COLOR = Color.rgb(49, 39, 110);

    private WebView web;
    private AdsBanner ads;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(STATUS_BAR_COLOR);
        getWindow().setNavigationBarColor(Color.WHITE);

        // Root draws the status-bar backdrop; the WebView itself is inset below it.
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(STATUS_BAR_COLOR);

        web = new WebView(this);
        web.setBackgroundColor(Color.WHITE);
        FrameLayout.LayoutParams webParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
        root.addView(web, webParams);

        // Keep the gesture/navigation area white while the page ends above it.
        View navigationInset = new View(this);
        navigationInset.setBackgroundColor(Color.WHITE);
        navigationInset.setClickable(false);
        root.addView(navigationInset, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, Gravity.BOTTOM));

        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int topInset;
            int bottomInset;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.statusBars()
                                | WindowInsets.Type.navigationBars()
                                | WindowInsets.Type.displayCutout());
                topInset = bars.top;
                bottomInset = insets.getInsets(WindowInsets.Type.navigationBars()).bottom;
            } else {
                topInset = insets.getSystemWindowInsetTop();
                bottomInset = insets.getSystemWindowInsetBottom();
            }

            FrameLayout.LayoutParams pageParams =
                    (FrameLayout.LayoutParams) web.getLayoutParams();
            pageParams.topMargin = topInset;
            pageParams.bottomMargin = bottomInset;
            web.setLayoutParams(pageParams);

            FrameLayout.LayoutParams navParams =
                    (FrameLayout.LayoutParams) navigationInset.getLayoutParams();
            navParams.height = bottomInset;
            navParams.gravity = Gravity.BOTTOM;
            navigationInset.setLayoutParams(navParams);
            return insets;
        });

        setContentView(root);
        root.requestApplyInsets();

        /* البانر الأصلي (AdMob) + جسر AndroidAds: وجود الجسر هو اللي يخلّي shared/ads.js
           يتوقّف داخل التطبيق، فما يتحمّلش AdSense في الـWebView. */
        ads = new AdsBanner(this, root, true);
        web.addJavascriptInterface(ads, "AndroidAds");

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return local(req);
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                if (ads != null) ads.setUrlAllowed(adAllowed(url));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (ads != null) ads.setUrlAllowed(adAllowed(url));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (u == null) return false;
                String host = u.getHost() == null ? "" : u.getHost();
                if (HOST.equals(host)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        try {
            ServiceWorkerController swc = ServiceWorkerController.getInstance();
            swc.setServiceWorkerClient(new ServiceWorkerClient() {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebResourceRequest req) {
                    return local(req);
                }
            });
        } catch (Throwable ignored) { }

        web.loadUrl(HOME);
    }

    /* البانر يظهر في كل شاشات الموقع داخل التطبيق، بما فيها صفحات الاختبار والأوراق،
       مثل ما كان في 1.5.0–1.5.2. */
    private static boolean adAllowed(String url) {
        if (url == null) return false;
        try {
            Uri u = Uri.parse(url);
            String host = u.getHost() == null ? "" : u.getHost();
            return HOST.equals(host);
        } catch (Exception e) {
            return false;
        }
    }

    private WebResourceResponse local(WebResourceRequest req) {
        Uri u = req == null ? null : req.getUrl();
        if (u == null) return null;
        String host = u.getHost() == null ? "" : u.getHost();
        if (!HOST.equals(host)) return null;
        String path = u.getPath();
        if (path == null || path.length() == 0 || "/".equals(path)) path = "/index.html";
        String p = path.startsWith("/") ? path.substring(1) : path;
        /* بصمة الملف: الصفحة تطلب «ملف.js?v=<بصمة المحتوى>». كان البصمة المطلوبة تختلف عن
           البصمة المحفوظة في الحزمة (_ver.json وقت البناء) فالملف تبدّل على السيرفر،
           فنرجّع null ليُجلب من الشبكة. بلا بصمة (أو بلا مدخل) نكمل من الحزمة كما هو. */
        String want = u.getQueryParameter("v");
        if (want != null && !want.isEmpty()) {
            String have = bundledVer(p);
            if (have == null || !have.equals(want)) return null;
        }
        InputStream in = open(p);
        if (in == null && p.indexOf('.') < 0) {
            InputStream d = open(p + "/index.html");
            if (d != null) { in = d; p = p + "/index.html"; }
        }
        if (in == null) return null;
        return new WebResourceResponse(mime(p), charset(p), in);
    }

    /* بصمات ملفات الحزمة (path → بصمة) تُولَّد وقت البناء في assets/www/_ver.json. */
    private java.util.Map<String, String> verMap = null;

    private String bundledVer(String p) {
        if (verMap == null) {
            verMap = new java.util.HashMap<String, String>();
            try {
                java.io.InputStream is = getAssets().open("www/_ver.json");
                java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
                is.close();
                org.json.JSONObject o = new org.json.JSONObject(bo.toString("UTF-8"));
                java.util.Iterator<String> it = o.keys();
                while (it.hasNext()) { String k = it.next(); verMap.put(k, o.optString(k, "")); }
            } catch (Exception ignored) { }
        }
        return verMap.get(p);
    }

    private InputStream open(String p) {
        try { return getAssets().open("www/" + p); } catch (Exception e) { return null; }
    }

    private static String mime(String p) {
        String q = p.toLowerCase();
        if (q.endsWith(".html") || q.endsWith(".htm")) return "text/html";
        if (q.endsWith(".js") || q.endsWith(".mjs")) return "application/javascript";
        if (q.endsWith(".css")) return "text/css";
        if (q.endsWith(".json")) return "application/json";
        if (q.endsWith(".webmanifest")) return "application/manifest+json";
        if (q.endsWith(".svg")) return "image/svg+xml";
        if (q.endsWith(".webp")) return "image/webp";
        if (q.endsWith(".png")) return "image/png";
        if (q.endsWith(".jpg") || q.endsWith(".jpeg")) return "image/jpeg";
        if (q.endsWith(".gif")) return "image/gif";
        if (q.endsWith(".ico")) return "image/x-icon";
        if (q.endsWith(".woff2")) return "font/woff2";
        if (q.endsWith(".woff")) return "font/woff";
        if (q.endsWith(".ttf")) return "font/ttf";
        if (q.endsWith(".mp3")) return "audio/mpeg";
        if (q.endsWith(".wav")) return "audio/wav";
        if (q.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    private static String charset(String p) {
        String m = mime(p);
        if (m.startsWith("text/") || m.contains("javascript") || m.contains("json") || m.contains("svg")) return "UTF-8";
        return null;
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) { web.goBack(); return; }
        super.onBackPressed();
    }
}
