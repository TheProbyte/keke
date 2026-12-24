package com.theprobyte.keke;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Display;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Cart extends Activity {
    private WebView game;
    private int top;
    private long lastLoss = -60000;
    private boolean paused;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 28) {
            // Paint behind the camera cutout; the page keeps its buttons clear of it.
            WindowManager.LayoutParams window = getWindow().getAttributes();
            window.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(window);
        }
        pace(false);
        open();
    }

    // How often the screen refreshes: 60 times a second is smooth and spares the battery.
    // The fastest a phone can do is there for whoever asks for it in Settings.
    @SuppressWarnings("deprecation")
    private void pace(boolean fast) {
        Display screen = getWindowManager().getDefaultDisplay();
        Display.Mode now = screen.getMode(), best = null;
        for (Display.Mode mode : screen.getSupportedModes()) {
            if (mode.getPhysicalWidth() != now.getPhysicalWidth()
                    || mode.getPhysicalHeight() != now.getPhysicalHeight()
                    || mode.getRefreshRate() < 59f) continue;
            if (best == null || (fast ? mode.getRefreshRate() > best.getRefreshRate()
                    : mode.getRefreshRate() < best.getRefreshRate())) best = mode;
        }
        if (best == null) return;
        WindowManager.LayoutParams window = getWindow().getAttributes();
        if (window.preferredDisplayModeId == best.getModeId()) return;
        window.preferredDisplayModeId = best.getModeId();
        getWindow().setAttributes(window);
    }

    private final class Screen {
        @JavascriptInterface public void fast(boolean on) {
            runOnUiThread(() -> pace(on));
        }
    }

    private void open() {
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
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // Android may kill the page to free memory. Start it again from the save,
                // on return if hidden. Give up if it is lost twice within a minute.
                ((ViewGroup) view.getParent()).removeView(view);
                view.destroy();
                game = null;
                if (paused) return true;
                long now = SystemClock.elapsedRealtime();
                boolean again = now - lastLoss < 60000;
                lastLoss = now;
                if (again) finish();
                else {
                    open();
                    hideBars();
                }
                return true;
            }
        });
        game.setOnApplyWindowInsetsListener((view, insets) -> {
            top = Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null
                    ? insets.getDisplayCutout().getSafeInsetTop() : 0;
            sendInsets();
            return insets;
        });
        // A long hold is part of the game. Only text boxes keep Android's own long press.
        game.setHapticFeedbackEnabled(false);
        // Android clicks by itself when something on a page is touched. The game has its own sounds.
        game.setSoundEffectsEnabled(false);
        getWindow().getDecorView().setSoundEffectsEnabled(false);
        game.setOnLongClickListener(view -> game == null
                || game.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE);
        game.getSettings().setMediaPlaybackRequiresUserGesture(false);
        game.getSettings().setJavaScriptEnabled(true);
        game.getSettings().setDomStorageEnabled(true);
        game.getSettings().setAllowFileAccess(false);
        game.getSettings().setAllowContentAccess(false);
        game.getSettings().setBlockNetworkLoads(true);
        // Keep the layout stable when the phone uses a large system font.
        game.getSettings().setTextZoom(100);
        game.addJavascriptInterface(new Updates(this, game), "KekeUpdates");
        game.addJavascriptInterface(new Haptics(this), "KekeTouch");
        game.addJavascriptInterface(new Screen(), "KekeScreen");
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
    }

    private void sendInsets() {
        if (game == null) return;
        // The extra space at the bottom keeps taps away from the home gesture.
        float density = getResources().getDisplayMetrics().density;
        game.evaluateJavascript("window.setInsets&&setInsets(" + Math.round(top / density) + ",10)", null);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && game != null) hideBars();
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        game.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() {
        paused = true;
        if (game != null) {
            game.evaluateJavascript("window.sleep&&sleep()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        paused = false;
        if (game == null) {
            open();
            hideBars();
            return;
        }
        game.onResume();
        game.evaluateJavascript("window.rouse&&rouse()", null);
    }

    @Override public void onBackPressed() {
        if (game == null) return;
        game.evaluateJavascript("window.goBack?goBack():false", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }
}
