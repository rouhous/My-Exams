package com.rouhous.myexams;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import java.io.InputStream;

/**
 * جاهز للاختبار — offline shell (no audio in the APK).
 *
 * The whole site shell (pages, question banks, images) is bundled under assets/www and
 * served from there, while anything not bundled (audio, licence, progress) goes to the
 * network as usual. Same origin as the real site, so localStorage, the Service Worker
 * and the on-demand audio downloads behave exactly like they do on the web.
 *
 * ServiceWorkerClient interception is needed because, once the site's Service Worker is
 * controlling the page, its fetches no longer pass through WebViewClient.
 */
public class MainActivity extends Activity {

    static final String HOME = "https://myexams.rouhous.com/";
    static final String HOST = "myexams.rouhous.com";

    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#0f4c55"));
        getWindow().setNavigationBarColor(Color.WHITE);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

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

    private WebResourceResponse local(WebResourceRequest req) {
        Uri u = req == null ? null : req.getUrl();
        if (u == null) return null;
        String host = u.getHost() == null ? "" : u.getHost();
        if (!HOST.equals(host)) return null;
        String path = u.getPath();
        if (path == null || path.length() == 0 || "/".equals(path)) path = "/index.html";
        String p = path.startsWith("/") ? path.substring(1) : path;
        InputStream in = open(p);
        if (in == null && p.indexOf('.') < 0) {
            InputStream d = open(p + "/index.html");
            if (d != null) { in = d; p = p + "/index.html"; }
        }
        if (in == null) return null;              // not bundled: audio, licence, progress -> network
        return new WebResourceResponse(mime(p), charset(p), in);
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
