package com.theprobyte.keke;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.webkit.JavascriptInterface;

/** Taps you can feel. A web page can only say how long to buzz; this also sets how hard. */
final class Haptics {
    private final Vibrator motor;
    private final AudioAttributes game = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_GAME).build();

    Haptics(Context context) {
        motor = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
    }

    /** times: "on,off,on..." in milliseconds. push: 1 to 255. */
    @JavascriptInterface public void buzz(String times, int push) {
        if (motor == null || !motor.hasVibrator()) return;
        try {
            String[] parts = times.split(",");
            int count = Math.min(parts.length, 9);
            long[] length = new long[count];
            int[] force = new int[count];
            for (int i = 0; i < count; i++) {
                length[i] = Math.max(1, Math.min(200, Long.parseLong(parts[i])));
                force[i] = i % 2 == 0 ? Math.max(1, Math.min(255, push)) : 0;
            }
            motor.vibrate(VibrationEffect.createWaveform(length, force, -1), game);
        } catch (RuntimeException ignored) {
            // A tap without a buzz is still a tap.
        }
    }
}
