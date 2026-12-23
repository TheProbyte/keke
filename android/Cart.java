package com.theprobyte.keke;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Cart extends Activity {
    private WebView game;
    private int top;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 28) {
            // Paint behind the camera cutout; the page keeps its buttons clear of it.
            WindowManager.LayoutParams window = getWindow().getAttributes();
            window.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(window);
        }
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(130, 212, 245));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) {
                sendInsets();
            }
        });
        game.setOnApplyWindowInsetsListener((view, insets) -> {
            top = Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null
                    ? insets.getDisplayCutout().getSafeInsetTop() : 0;
            sendInsets();
            return insets;
        });
        game.getSettings().setJavaScriptEnabled(true);
        game.getSettings().setDomStorageEnabled(true);
        game.getSettings().setAllowFileAccess(false);
        game.getSettings().setAllowContentAccess(false);
        game.getSettings().setBlockNetworkLoads(true);
        // Keep the layout stable when the phone uses a large system font.
        game.getSettings().setTextZoom(100);
        game.addJavascriptInterface(new Updates(this), "KekeUpdates");
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
    }

    private void sendInsets() {
        // The extra space at the bottom keeps taps away from the home gesture.
        float density = getResources().getDisplayMetrics().density;
        game.evaluateJavascript("window.setInsets&&setInsets(" + Math.round(top / density) + ",10)", null);
    }

    @SuppressWarnings("deprecation")
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) game.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() {
        game.evaluateJavascript("window.sleep&&sleep()", null);
        game.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.rouse&&rouse()", null);
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("window.goBack?goBack():false", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }
}
