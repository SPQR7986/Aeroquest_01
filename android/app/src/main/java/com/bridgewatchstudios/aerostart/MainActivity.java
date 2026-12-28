package com.bridgewatchstudios.aerostart;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;

/** Shows the game, which is bundled in the app's assets, in a full-screen WebView. */
public class MainActivity extends Activity {
    // A fixed https address, answered from the assets below, so saved scores always belong to the same place.
    private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/";

    private WebView web;
    private boolean loaded;
    private long lastBack = -10_000;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 23, 38));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);            // scores, daily flights and the chest
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setTextZoom(100);
        web.setWebViewClient(new Client());
        setContentView(web);

        if (Build.VERSION.SDK_INT >= 35) {                       // the game draws behind the system bars: tell it how big they are
            web.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                load(i.top, i.bottom);
                return WindowInsets.CONSUMED;
            });
        } else load(0, 0);

        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
    }

    private void load(int top, int bottom) {
        if (loaded) return;
        loaded = true;
        float d = getResources().getDisplayMetrics().density;
        web.loadUrl(HOME + "index.html?top=" + Math.round(top / d) + "&bottom=" + Math.round(bottom / d));
    }

    /** Steering is a sideways swipe, which is easily taken for "back". The first one only pauses the flight. */
    private void back() {
        long now = SystemClock.elapsedRealtime();
        if (now - lastBack < 2500) { moveTaskToBack(true); return; }
        lastBack = now;
        web.evaluateJavascript("window.pauseGame && pauseGame()", null);
        Toast.makeText(this, R.string.back_again, Toast.LENGTH_SHORT).show();
    }

    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }            // Android 12 and older

    @Override protected void onPause() {
        web.evaluateJavascript("window.hideGame && hideGame()", null);
        web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.showGame && showGame()", null);
    }

    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost()) || u.getPath() == null) return null;
            String path = u.getPath().substring(1);
            String type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript" : path.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream";
            try {
                return new WebResourceResponse(type, type.startsWith("text/") ? "utf-8" : null, getAssets().open(path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {   // links to the legal pages open in the browser
            if (HOST.equals(r.getUrl().getHost())) return false;
            try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* no browser on this phone */ }
            return true;
        }

        @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {   // Android freed the game's memory: start it again
            recreate();
            return true;
        }
    }
}
