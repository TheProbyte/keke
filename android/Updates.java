package com.theprobyte.keke;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

public final class Updates {
    private static final String ROOT = "https://raw.githubusercontent.com/TheProbyte/keke/main/downloads/";
    private final Activity app;
    private final WebView game;
    private boolean busy;

    Updates(Activity app, WebView game) {
        this.app = app;
        this.game = game;
    }

    // WebView can only request a check. All decisions about network and installation
    // stay native, with a fixed origin and explicit confirmation.
    @JavascriptInterface public void check() {
        app.runOnUiThread(() -> {
            if (!busy && alive()) run(null);
        });
    }

    // A quiet look when the game opens. It only tells the page that something newer
    // exists; downloading and installing still start with a tap. Offline means silence.
    @JavascriptInterface public void peek() {
        new Thread(() -> {
            try {
                JSONObject info = latest();
                if (info.getInt("versionCode") <= installed().versionCode) return;
                String call = "window.updateReady&&updateReady(" + JSONObject.quote(info.getString("versionName")) + ")";
                app.runOnUiThread(() -> {
                    if (alive()) game.evaluateJavascript(call, null);
                });
            } catch (Exception offline) {
                // Try again next time.
            }
        }, "KekeUpdatePeek").start();
    }

    private boolean alive() { return !app.isFinishing() && !app.isDestroyed(); }

    private AlertDialog.Builder dialog(String title, String message) {
        return new AlertDialog.Builder(app, android.R.style.Theme_Material_Light_Dialog_Alert)
                .setTitle(title).setMessage(message);
    }

    private static void fetch(String file, OutputStream out, int remaining) throws IOException {
        HttpsURLConnection connection = (HttpsURLConnection) new URL(ROOT + file).openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(15000);
        try {
            if (connection.getResponseCode() != 200) throw new IOException();
            try (InputStream in = connection.getInputStream()) {
                byte[] buffer = new byte[8192];
                int n;
                while ((n = in.read(buffer)) != -1) {
                    remaining -= n;
                    if (remaining < 0) throw new IOException();
                    out.write(buffer, 0, n);
                }
            }
        } finally {
            connection.disconnect();
        }
    }

    private void run(JSONObject release) {
        busy = true;
        AlertDialog progress = dialog("Origin", release == null
                ? "Checking GitHub for updates…" : "Downloading and verifying the update…")
                .setCancelable(false).show();
        new Thread(() -> {
            Runnable result;
            try {
                result = release == null ? lookup() : download(release);
            } catch (Exception error) {
                String message = error instanceof SecurityException
                        ? "The update did not pass verification. Nothing was installed. Check again later."
                        : "Couldn’t reach the update or read its files. Check your connection and try again.";
                result = () -> dialog("Update unavailable", message)
                        .setPositiveButton("Retry", (d, i) -> run(null)).setNegativeButton("Close", null).show();
            }
            Runnable finished = result;
            app.runOnUiThread(() -> {
                busy = false;
                progress.dismiss();
                if (alive()) finished.run();
            });
        }, "KekeUpdates").start();
    }

    private PackageInfo installed() throws Exception {
        return app.getPackageManager().getPackageInfo(app.getPackageName(), PackageManager.GET_SIGNATURES);
    }

    private static JSONObject latest() throws Exception {
        ByteArrayOutputStream data = new ByteArrayOutputStream();
        fetch("update-2.json", data, 16384);
        return new JSONObject(data.toString("UTF-8"));
    }

    private Runnable lookup() throws Exception {
        JSONObject info = latest();
        PackageInfo current = installed();
        if (info.getInt("versionCode") <= current.versionCode) {
            return () -> dialog("You’re up to date", "Installed version " + current.versionName)
                    .setPositiveButton("Done", null).show();
        }
        String message = "Version " + current.versionName + " → " + info.getString("versionName")
                + "\n\n" + info.getString("notes") + "\n\nAndroid will ask before installing.";
        return () -> dialog("Update available", message)
                .setPositiveButton("Download", (d,i) -> run(info)).setNegativeButton("Later", null).show();
    }

    private Runnable download(JSONObject info) throws Exception {
        File tmp = File.createTempFile("keke", ".apk", app.getCacheDir());
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            try (OutputStream stream = new java.security.DigestOutputStream(new FileOutputStream(tmp), digest)) {
                fetch("Keke-Origin-2.apk", stream, 32 * 1024 * 1024);
            }
            StringBuilder hex = new StringBuilder();
            for (byte b : digest.digest()) hex.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
            if (!hex.toString().equals(info.getString("sha256"))) throw new SecurityException();

            PackageInfo old = installed();
            PackageInfo next = app.getPackageManager().getPackageArchiveInfo(
                    tmp.getAbsolutePath(), PackageManager.GET_SIGNATURES);
            if (next == null || !old.packageName.equals(next.packageName)
                    || next.versionCode <= old.versionCode || next.versionCode != info.getInt("versionCode")
                    || !info.getString("versionName").equals(next.versionName)
                    || old.signatures == null || old.signatures.length != 1
                    || !Arrays.equals(next.signatures, old.signatures)) throw new SecurityException();
            if (!tmp.renameTo(UpdateFile.apk(app))) throw new IOException();
            return this::install;
        } finally {
            tmp.delete();
        }
    }

    private void install() {
        if (!app.getPackageManager().canRequestPackageInstalls()) {
            dialog("Allow updates from Origin",
                    "In Android settings, allow installs from this app. Come back here and tap Install.")
                    .setPositiveButton("Settings", (d,i) -> {
                        if (launch(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + app.getPackageName())))) {
                            dialog("Update verified", "Continue to Android’s installer?")
                                    .setPositiveButton("Install", (a,b) -> install())
                                    .setNegativeButton("Later", null).show();
                        }
                    }).setNegativeButton("Later", null).show();
            return;
        }
        launch(new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI, UpdateFile.TYPE)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
    }

    private boolean launch(Intent intent) {
        try {
            app.startActivity(intent);
            return true;
        } catch (RuntimeException unavailable) {
            dialog("Can’t open installer", "Try installing the APK directly from the GitHub repository.")
                    .setPositiveButton("Close", null).show();
            return false;
        }
    }
}
