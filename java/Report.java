package pk.smaa.taqweem;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.os.Build;
import android.os.Process;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;

/** Remembers why the app closed soon after it was opened and says so, once, at the next opening. Nothing is sent anywhere by itself. */
final class Report {
    private static final String PREFS = "smaa.report";
    private static final long SOON = 60000;
    /** The report that is on the screen now; stays until a button is pressed, also when the phone is turned. */
    static String text = null;
    private static boolean looked = false;

    private Report() { }

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    private static File file(Context c) { return new File(c.getFilesDir(), "crash.txt"); }

    /** From the start of the process: Java errors are written down before Android closes the app as usual. */
    static void install(final Context c) {
        final Thread.UncaughtExceptionHandler old = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
            @Override public void uncaughtException(Thread t, Throwable e) {
                try {
                    StringWriter w = new StringWriter();
                    e.printStackTrace(new PrintWriter(w));
                    String s = w.toString();
                    int cause = s.lastIndexOf("Caused by:");
                    if (s.length() > 5000) s = s.substring(0, 2500) + "\n...\n" + (cause > 2500 ? s.substring(cause, Math.min(s.length(), cause + 2500)) : "");
                    FileOutputStream o = new FileOutputStream(file(c));
                    o.write((System.currentTimeMillis() + "\n" + Process.myPid() + "\n" + t.getName() + "\n" + s).getBytes("UTF-8"));
                    o.getFD().sync();
                    o.close();
                } catch (Throwable x) { /* the normal way below */ }
                if (old != null) old.uncaughtException(t, e); else Process.killProcess(Process.myPid());
            }
        });
    }

    private static String read(InputStream in, int max) throws Exception {
        try {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] k = new byte[16384];
            int n;
            while (b.size() < max && (n = in.read(k)) > 0) b.write(k, 0, n);
            return b.toString("UTF-8");
        } finally { in.close(); }
    }

    private static String day(long t) { return new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date(t)); }

    /** The app is being opened: is there a new failed opening to tell about? */
    static void check(Context c) {
        if (looked) return;
        looked = true;
        try {
            SharedPreferences p = prefs(c);
            long seen = p.getLong("seen", -1), now = System.currentTimeMillis();
            String opens = p.getString("opens", "");
            /* first opening with this version: older troubles are not news */
            if (seen < 0) seen = now - 3 * 86400000L;
            String java = null;
            long javaAt = 0;
            int javaPid = 0;
            File f = file(c);
            if (f.exists()) {
                String[] s = read(new FileInputStream(f), 20000).split("\n", 4);
                if (s.length == 4) { javaAt = Long.parseLong(s[0]); javaPid = Integer.parseInt(s[1]); java = "thread " + s[2] + "\n" + s[3]; }
            }
            String out = null;
            newest = Math.max(seen, javaAt);
            if (Build.VERSION.SDK_INT >= 30) out = Exits.look(c, seen, opens, java, javaPid);
            if (Build.VERSION.SDK_INT < 30 && java != null && javaAt > seen && soon(opens, javaPid, javaAt) >= 0) out = "JAVA ERROR " + day(javaAt) + "\n" + java;
            /* "seen" goes in before the report is shown, so a report can never keep the app from opening.
               It is the newest closing that was read, not the time now: Android can write a crash down a few seconds late, and that one is told next time */
            p.edit().putLong("seen", newest).commit();
            if (out != null) { String g = p.getString("gone", ""); text = head(c) + "\n" + out + (g.isEmpty() ? "" : "\nPage opened again:\n" + g + "\n"); }
        } catch (Throwable t) { text = null; }
    }

    private static long newest = 0;

    private static String add(String list, String x, int max) {
        String[] l = list.isEmpty() ? new String[0] : list.split("\n");
        StringBuilder b = new StringBuilder(x);
        for (int i = 0; i < l.length && i < max - 1; i++) b.append("\n").append(l[i]);
        return b.toString();
    }

    /** Notes the last openings (process number and time). */
    static void opened(Context c) {
        try { SharedPreferences p = prefs(c); p.edit().putString("opens", add(p.getString("opens", ""), Process.myPid() + " " + System.currentTimeMillis(), 8)).commit(); } catch (Throwable t) { /* ignore */ }
    }

    /** The page's own process ended and the app opened it again by itself: only a note for a later report. */
    static void pageGone(Context c, boolean crashed) {
        try { SharedPreferences p = prefs(c); p.edit().putString("gone", add(p.getString("gone", ""), day(System.currentTimeMillis()) + (crashed ? " page crashed" : " page closed by Android"), 6)).commit(); } catch (Throwable t) { /* ignore */ }
    }

    /** Milliseconds between the last opening in this process and the time given; -1 when it was not soon after an opening. */
    private static long soon(String opens, int pid, long at) {
        for (String o : opens.split("\n")) {
            String[] x = o.split(" ");
            if (x.length != 2 || Integer.parseInt(x[0]) != pid) continue;
            long d = at - Long.parseLong(x[1]);
            if (d >= 0 && d < SOON) return d;
        }
        return -1;
    }

    private static String head(Context c) {
        StringBuilder b = new StringBuilder("Taqweem report\n");
        try {
            PackageInfo i = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            b.append("App ").append(i.versionName).append(" (").append(i.versionCode).append(")");
            String w = c.getSharedPreferences("CapWebViewSettings", Context.MODE_PRIVATE).getString("serverBasePath", "");
            b.append(", pages ").append(w == null || w.isEmpty() ? "inside" : new File(w).getName()).append("\n");
        } catch (Throwable t) { b.append("\n"); }
        b.append(Build.MANUFACTURER).append(" ").append(Build.MODEL).append(", Android ").append(Build.VERSION.RELEASE).append(" (").append(Build.VERSION.SDK_INT).append(")\n");
        try {
            PackageInfo w = Build.VERSION.SDK_INT >= 26 ? WebView.getCurrentWebViewPackage() : null;
            b.append("WebView ").append(w == null ? "none" : w.packageName + " " + w.versionName).append("\n");
        } catch (Throwable t) { b.append("WebView ?\n"); }
        try { b.append("Free space ").append(c.getFilesDir().getUsableSpace() / 1048576L).append(" MB\n"); } catch (Throwable t) { /* ignore */ }
        return b.toString();
    }

    /** Only touched on Android 11 and newer. */
    private static final class Exits {
        static String name(int r) {
            switch (r) {
                case ApplicationExitInfo.REASON_CRASH: return "JAVA ERROR";
                case ApplicationExitInfo.REASON_CRASH_NATIVE: return "NATIVE CRASH";
                case ApplicationExitInfo.REASON_ANR: return "NOT RESPONDING";
                case ApplicationExitInfo.REASON_INITIALIZATION_FAILURE: return "START FAILED";
                case ApplicationExitInfo.REASON_DEPENDENCY_DIED: return "closed with another app";
                case ApplicationExitInfo.REASON_LOW_MEMORY: return "low memory";
                case ApplicationExitInfo.REASON_SIGNALED: return "signal";
                case ApplicationExitInfo.REASON_EXIT_SELF: return "ended itself";
                case ApplicationExitInfo.REASON_USER_REQUESTED: return "closed by user or update";
                case ApplicationExitInfo.REASON_EXCESSIVE_RESOURCE_USAGE: return "too much battery or memory";
                default: return "other " + r;
            }
        }

        static boolean bad(int r) {
            return r == ApplicationExitInfo.REASON_CRASH || r == ApplicationExitInfo.REASON_CRASH_NATIVE || r == ApplicationExitInfo.REASON_ANR || r == ApplicationExitInfo.REASON_INITIALIZATION_FAILURE;
        }

        static String look(Context c, long seen, String opens, String java, int javaPid) {
            ActivityManager m = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
            List<ApplicationExitInfo> l = m.getHistoricalProcessExitReasons(c.getPackageName(), 0, 10);
            ApplicationExitInfo hit = null;
            long after = -1;
            StringBuilder all = new StringBuilder("\nLast closings:\n");
            for (ApplicationExitInfo e : l) {
                if (!c.getPackageName().equals(e.getProcessName())) continue;
                /* without a note of the opening (first time with this version) every recent crash counts */
                long d = opens.isEmpty() ? 0 : soon(opens, e.getPid(), e.getTimestamp());
                if (hit == null && bad(e.getReason()) && e.getTimestamp() > seen && d >= 0) { hit = e; after = d; }
                newest = Math.max(newest, e.getTimestamp());
                all.append(day(e.getTimestamp())).append(" ").append(name(e.getReason())).append(" ").append(e.getStatus()).append(e.getDescription() == null ? "" : " " + e.getDescription()).append("\n");
            }
            if (hit == null) return null;
            String more = "";
            if (hit.getReason() == ApplicationExitInfo.REASON_CRASH) more = java != null && javaPid == hit.getPid() ? java : "";
            else {
                try {
                    InputStream in = hit.getTraceInputStream();
                    if (in != null) more = hit.getReason() == ApplicationExitInfo.REASON_ANR ? mainThread(read(in, 2000000)) : words(read(in, 400000));
                } catch (Throwable t) { more = "trace: " + t; }
            }
            return name(hit.getReason()) + " " + day(hit.getTimestamp()) + (after > 0 ? ", " + after + " ms after opening" : "") + "\n" + more + all;
        }

        static String mainThread(String s) {
            int i = s.indexOf("\"main\"");
            if (i < 0) return s.substring(0, Math.min(1500, s.length()));
            int e = s.indexOf("\n\n", i);
            return s.substring(i, Math.min(e < 0 ? s.length() : e, i + 3500));
        }

        /** Android's file about a native crash is binary: keep the readable words that say where it happened. */
        static String words(String s) {
            LinkedHashSet<String> keep = new LinkedHashSet<String>();
            for (String w : s.split("[^\\x20-\\x7e]+")) {
                String x = w.trim();
                if (x.length() < 6 || !(x.contains("SIG") || x.contains(".so") || x.contains("::") || x.contains("bort") || x.contains("heck failed") || x.contains("ointer") || x.contains("WebView") || x.contains("hrom"))) continue;
                keep.add(x.length() > 160 ? x.substring(0, 160) : x);
                if (keep.size() >= 45) break;
            }
            StringBuilder b = new StringBuilder();
            for (String x : keep) b.append(x).append("\n");
            return b.toString();
        }
    }

    /* ---------- the screen, made without the WebView ---------- */
    private static LinearLayout.LayoutParams top(int px) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p.topMargin = px;
        return p;
    }

    private static TextView line(Activity a, String s, int size, String color) {
        TextView t = new TextView(a);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(Color.parseColor(color));
        t.setGravity(Gravity.CENTER);
        t.setLineSpacing(0f, 1.25f);
        return t;
    }

    static View screen(final Activity a, final Runnable open) {
        float d = a.getResources().getDisplayMetrics().density;
        int p = (int) (22 * d);
        LinearLayout box = new LinearLayout(a);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(p, (int) (48 * d), p, (int) (48 * d));
        box.addView(line(a, "تقویم", 32, "#F7F1E3"));
        box.addView(line(a, "پچھلی بار ایپ کھلتے ہی بند ہو گئی تھی۔ وجہ لکھ لی گئی ہے۔ آپ کا ریکارڈ محفوظ ہے۔", 18, "#F4EFE3"), top((int) (14 * d)));
        Button go = new Button(a);
        go.setText("ایپ کھولیں");
        go.setTextSize(18);
        go.setAllCaps(false);
        go.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { text = null; open.run(); } });
        box.addView(go, top((int) (20 * d)));
        Button send = new Button(a);
        send.setText("وجہ بھیجیں (WhatsApp وغیرہ)");
        send.setTextSize(16);
        send.setAllCaps(false);
        final String all = text;
        send.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                try { a.startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, all), null)); } catch (Throwable t) { /* no app to send with */ }
            }
        });
        box.addView(send, top((int) (8 * d)));
        box.addView(line(a, "یہ خود کہیں نہیں جاتی۔ اس میں صرف فون کا ماڈل اور خرابی کی تفصیل ہے۔", 14, "#A9BDB6"), top((int) (8 * d)));
        TextView t = line(a, all, 11, "#C9D8D2");
        t.setGravity(Gravity.LEFT);
        t.setTextDirection(View.TEXT_DIRECTION_LTR);
        t.setTypeface(android.graphics.Typeface.MONOSPACE);
        t.setTextIsSelectable(true);
        box.addView(t, top((int) (18 * d)));
        ScrollView s = new ScrollView(a);
        s.setBackgroundColor(Color.parseColor("#0E2523"));
        s.addView(box);
        return s;
    }
}
