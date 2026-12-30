package pk.smaa.taqweem;

import android.content.SharedPreferences;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

import java.lang.ref.WeakReference;

public class MainActivity extends BridgeActivity {
    private static WeakReference<View> start = new WeakReference<View>(null);

    /** If a downloaded web bundle fails to start three times in a row, go back to files that worked. */
    private void guardOta() {
        try {
            SharedPreferences o = getSharedPreferences(UpdPlugin.OTA_PREFS, MODE_PRIVATE);
            SharedPreferences w = getSharedPreferences("CapWebViewSettings", MODE_PRIVATE);
            String p = w.getString("serverBasePath", null);
            if (p == null || p.isEmpty()) return;
            int boots = o.getInt("boots", 0);
            if (!o.getBoolean("ok", true) && boots >= 3) {
                /* the last update that did run well, else the files inside the installed app */
                String good = o.getString("good", "");
                if (!good.isEmpty() && !good.equals(p) && new java.io.File(good, "index.html").exists()) w.edit().putString("serverBasePath", good).commit();
                else w.edit().remove("serverBasePath").commit();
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

    /** This opening only shows why the last one failed. The page is not started, so the same trouble cannot close this screen too. */
    private boolean report = false;
    @Override public void setContentView(int id) {
        if (report) { if (!stopped) { stopped = true; throw new IllegalStateException("report first"); } return; }
        super.setContentView(id);
    }
    private boolean stopped = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdPlugin.class);
        registerPlugin(WidgetPlugin.class);
        Report.check(this);
        report = Report.text != null;
        if (!report) { Report.opened(this); guardOta(); }
        try { super.onCreate(savedInstanceState); } catch (RuntimeException e) { if (getBridge() != null) throw e; }
        catch (LinkageError e) { /* WebView files are being replaced right now */ }
        if (report) { super.setContentView(Report.screen(this, new Runnable() { @Override public void run() { recreate(); } })); return; }
        if (getBridge() == null) { waitForWebView(); return; }
        tries = 0;
        showStart();
        getBridge().addWebViewListener(new WebViewListener() {
            /* Android ended the page's own process (low memory, WebView update): open the page again instead of closing the app */
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                long now = android.os.SystemClock.elapsedRealtime();
                if (now - goneAt > 60000) gone = 0;
                goneAt = now;
                Report.pageGone(MainActivity.this, detail != null && detail.didCrash());
                if (++gone > 4) return false;
                fresh();
                return true;
            }
        });
    }

    /* ---------- the phone's WebView is missing for a moment (Play Store is updating it) ---------- */
    private static int tries = 0, gone = 0;
    private static long goneAt = 0;
    private final Handler hand = new Handler(Looper.getMainLooper());
    private final Runnable again = new Runnable() { @Override public void run() { if (!isFinishing() && !isDestroyed()) recreate(); } };

    /** Starts again in a new process: after the page's process is gone the rest of an older WebView can crash. In the background it only ends, the next opening is then normal.
     *  At once, not a moment later: in that moment the WebView goes on working with the page that is gone and can crash the app. */
    private void fresh() {
        try { if (shownNow) startActivity(new Intent(MainActivity.this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK)); } catch (Throwable t) { /* opens at the next touch */ }
        android.os.Process.killProcess(android.os.Process.myPid());
    }

    private void later(long ms) { hand.removeCallbacks(again); hand.postDelayed(again, ms); }

    private TextView line(String s, int size, String color) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(Color.parseColor(color));
        t.setGravity(Gravity.CENTER);
        t.setLineSpacing(0f, 1.25f);
        return t;
    }

    /** Says what is happening in Urdu and opens the app by itself as soon as the WebView is back. */
    private void waitForWebView() {
        tries++;
        float d = getResources().getDisplayMetrics().density;
        int p = (int) (28 * d);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(p, p, p, p);
        box.setBackgroundColor(Color.parseColor("#0E2523"));
        box.addView(line("تقویم", 34, "#F7F1E3"));
        ProgressBar bar = new ProgressBar(this);
        LinearLayout.LayoutParams bp = new LinearLayout.LayoutParams((int) (34 * d), (int) (34 * d));
        bp.topMargin = bp.bottomMargin = (int) (20 * d);
        box.addView(bar, bp);
        box.addView(line("ذرا رکیے، آپ کا فون اپنا ایک حصہ (WebView) اپڈیٹ کر رہا ہے۔ ایپ خود کھل جائے گی۔ آپ کا ریکارڈ محفوظ ہے۔", 18, "#F4EFE3"));
        if (tries > 6) {
            LinearLayout.LayoutParams mp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            mp.topMargin = (int) (18 * d);
            box.addView(line("دیر ہو رہی ہو تو Play Store میں Android System WebView کھول کر Enable یا Update دبائیں۔", 16, "#A9BDB6"), mp);
            Button b = new Button(this);
            b.setText("Play Store کھولیں");
            b.setAllCaps(false);
            b.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.webview"))); } catch (Throwable t) { /* no Play Store */ }
                }
            });
            box.addView(b, mp);
        }
        setContentView(box);
        if (shownNow) later(tries > 20 ? 6000 : 2500);
    }

    private boolean shownNow = false;

    @Override public void onStart() { super.onStart(); shownNow = true; if (getBridge() == null && !report) later(tries > 20 ? 6000 : 2500); }
    @Override public void onStop() { shownNow = false; if (getBridge() == null) hand.removeCallbacks(again); super.onStop(); }
    @Override public void onDestroy() {
        hand.removeCallbacks(again);
        super.onDestroy();
    }

    /* back button: the page closes its top screen (back.js); if there is none, or the page does not answer, Android leaves the app */
    private boolean asking = false;
    private void leave() { asking = false; if (!isFinishing() && !isDestroyed()) super.onBackPressed(); }
    @Override public void onBackPressed() {
        if (asking) return;
        WebView v = getBridge() == null ? null : getBridge().getWebView();
        if (v == null) { leave(); return; }
        asking = true;
        final Runnable late = new Runnable() { @Override public void run() { if (asking) leave(); } };
        hand.postDelayed(late, 1200);
        try {
            v.evaluateJavascript("!!(window.TaqweemBack && TaqweemBack())", new ValueCallback<String>() {
                @Override public void onReceiveValue(String r) {
                    hand.removeCallbacks(late);
                    if (!asking) return;
                    if ("true".equals(r)) asking = false; else leave();
                }
            });
        } catch (RuntimeException e) { hand.removeCallbacks(late); leave(); }
    }

    /* the wrapper's own versions of these expect a page and would stop the app without one */
    @Override public void onSaveInstanceState(Bundle out) { if (getBridge() != null) super.onSaveInstanceState(out); }
    @Override public void onRestart() { try { super.onRestart(); } catch (NullPointerException e) { if (getBridge() != null) throw e; } }
    @Override public void onDetachedFromWindow() { try { super.onDetachedFromWindow(); } catch (NullPointerException e) { if (getBridge() != null) throw e; } }
}
