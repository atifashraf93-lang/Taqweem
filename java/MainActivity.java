package pk.smaa.taqweem;

import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import com.getcapacitor.BridgeActivity;

import java.lang.ref.WeakReference;

public class MainActivity extends BridgeActivity {
    private static WeakReference<View> start = new WeakReference<View>(null);

    /** If a downloaded web bundle fails to start twice in a row, go back to the bundled files. */
    private void guardOta() {
        try {
            SharedPreferences o = getSharedPreferences(UpdPlugin.OTA_PREFS, MODE_PRIVATE);
            SharedPreferences w = getSharedPreferences("CapWebViewSettings", MODE_PRIVATE);
            String p = w.getString("serverBasePath", null);
            if (p == null || p.isEmpty()) return;
            int boots = o.getInt("boots", 0);
            if (!o.getBoolean("ok", true) && boots >= 2) {
                w.edit().remove("serverBasePath").commit();
                o.edit().putBoolean("ok", true).putInt("boots", 0).commit();
            } else if (!o.getBoolean("ok", true)) {
                o.edit().putInt("boots", boots + 1).commit();
            }
        } catch (Throwable t) { /* ignore */ }
    }

    /** Logo, name and a small spinner over the web page until it has drawn itself, so the app never opens to an empty screen. */
    private void showStart() {
        try {
            float d = getResources().getDisplayMetrics().density;
            LinearLayout box = new LinearLayout(this);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER);
            ImageView logo = new ImageView(this);
            logo.setImageResource(getResources().getIdentifier("ic_launcher", "mipmap", getPackageName()));
            box.addView(logo, new LinearLayout.LayoutParams((int) (112 * d), (int) (112 * d)));
            TextView name = new TextView(this);
            name.setText("تقویم");
            name.setTextColor(Color.parseColor("#F7F1E3"));
            name.setTextSize(34);
            name.setGravity(Gravity.CENTER);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            lp.topMargin = (int) (14 * d);
            box.addView(name, lp);
            ProgressBar bar = new ProgressBar(this);
            LinearLayout.LayoutParams bp = new LinearLayout.LayoutParams((int) (34 * d), (int) (34 * d));
            bp.topMargin = (int) (22 * d);
            box.addView(bar, bp);
            FrameLayout f = new FrameLayout(this);
            f.setBackgroundColor(Color.parseColor("#0E2523"));
            f.setClickable(true);
            f.addView(box, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            addContentView(f, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            start = new WeakReference<View>(f);
            new Handler(Looper.getMainLooper()).postDelayed(new Runnable() { @Override public void run() { hideStart(); } }, 10000);
        } catch (Throwable t) { /* the logo is only decoration */ }
    }

    static void hideStart() {
        final View v = start.get();
        if (v == null) return;
        start = new WeakReference<View>(null);
        v.post(new Runnable() {
            @Override public void run() {
                v.animate().alpha(0f).setDuration(220).withEndAction(new Runnable() {
                    @Override public void run() { ViewGroup p = (ViewGroup) v.getParent(); if (p != null) p.removeView(v); }
                });
            }
        });
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdPlugin.class);
        registerPlugin(WidgetPlugin.class);
        guardOta();
        super.onCreate(savedInstanceState);
        showStart();
    }
}
