package com.capacitorjs.plugins.localnotifications;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;

import com.getcapacitor.CapConfig;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Android allows an app 500 alarms and throws an error at the next one, which closed the app at every opening.
 * All notifications stay written down in the plugin's own storage; only the nearest ones are given to Android as alarms,
 * an alarm that is already right is left alone, and an error from Android never closes the app.
 * Copied into the notification plugin by native/patch-ln.py.
 */
public class Alarms {
    static final String TAG = "TaqweemAlarms", PREFS = "smaa.alarms";
    /** Alarms at Android at the same time; every notification that fires brings in the next ones. */
    static final int KEEP = 48;
    static final long MIN = 60000L, HOUR = 60 * MIN;

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    private static AlarmManager am(Context c) { return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); }
    private static boolean exact(Context c) { return Build.VERSION.SDK_INT < 31 || am(c).canScheduleExactAlarms(); }

    static boolean dated(LocalNotification n) {
        LocalNotificationSchedule s = n.getSchedule();
        return s != null && s.getAt() != null && !s.isRepeating();
    }

    /** The alarm Android has for this number, or null. */
    private static PendingIntent known(Context c, int id) {
        int f = PendingIntent.FLAG_NO_CREATE | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        return PendingIntent.getBroadcast(c, id, new Intent(c, TimedNotificationPublisher.class), f);
    }

    static void drop(Context c, int id) {
        PendingIntent p = known(c, id);
        if (p != null) { am(c).cancel(p); p.cancel(); }
        prefs(c).edit().remove("a" + id).apply();
    }

    /** Give back every alarm this app may still have, also ones nobody knows about any more. */
    private static void clean(Context c) {
        Log.w(TAG, "clean start");
        if (Build.VERSION.SDK_INT >= 34) am(c).cancelAll();
        int[][] r = { { 0, 320 }, { 1000, 1040 }, { 2000, 3320 }, { 4000, 4010 }, { 6999, 7040 }, { 8000, 8050 } };
        for (int[] x : r) for (int id = x[0]; id < x[1]; id++) {
            PendingIntent p = known(c, id);
            if (p != null) { am(c).cancel(p); p.cancel(); }
        }
        SharedPreferences.Editor e = prefs(c).edit();
        for (String k : prefs(c).getAll().keySet()) if (k.startsWith("a")) e.remove(k);
        e.putLong("clean", System.currentTimeMillis()).apply();
        /* the home screen widget sets its own alarm again */
        try { c.sendBroadcast(new Intent("pk.smaa.taqweem.WIDGET_TICK").setClassName(c, "pk.smaa.taqweem.TaqweemWidget")); } catch (Throwable t) { /* no widget */ }
    }

    static synchronized void fill(Context c, LocalNotificationManager m, NotificationStorage st) {
        try {
            SharedPreferences p = prefs(c);
            if (p.getInt("v", 0) < 1) { clean(c); p.edit().putInt("v", 1).apply(); }
            long now = System.currentTimeMillis();
            List<LocalNotification> next = new ArrayList<LocalNotification>();
            for (LocalNotification n : st.getSavedNotifications()) {
                if (n.getId() == null || !dated(n)) continue;
                if (n.getSchedule().getAt().getTime() > now) next.add(n);
                else if (old(n)) st.deleteNotification(String.valueOf(n.getId()));
            }
            Collections.sort(next, new Comparator<LocalNotification>() {
                @Override public int compare(LocalNotification a, LocalNotification b) { return a.getSchedule().getAt().compareTo(b.getSchedule().getAt()); }
            });
            /* now and then the very next ones are set again, in case the phone's battery saver threw them away */
            boolean again = Math.abs(now - p.getLong("again", 0)) > 6 * HOUR, ok = false;
            String ex = exact(c) ? "e" : "i";
            int set = 0;
            for (int round = 0; round < 2 && !ok; round++) {
                ok = true;
                for (int i = 0; i < next.size(); i++) {
                    LocalNotification n = next.get(i);
                    int id = n.getId();
                    if (i >= KEEP) { if (p.contains("a" + id) || known(c, id) != null) drop(c, id); continue; }
                    String sign = ex + n.getSource().hashCode() + "." + n.getSchedule().getAt().getTime();
                    if (sign.equals(p.getString("a" + id, "")) && !(again && i < 3) && known(c, id) != null) continue;
                    try {
                        drop(c, id);
                        m.arm(n);
                        p.edit().putString("a" + id, sign).apply();
                        set++;
                    } catch (RuntimeException e) {
                        Log.w(TAG, "alarm refused: " + e);
                        ok = false;
                        break;
                    }
                }
                if (!ok && (round > 0 || Math.abs(now - p.getLong("clean", 0)) < 10 * MIN && p.getBoolean("full", false))) break;
                if (!ok) clean(c);
            }
            Set<String> have = new HashSet<String>();
            for (LocalNotification n : next) have.add("a" + n.getId());
            SharedPreferences.Editor e = p.edit();
            for (String k : p.getAll().keySet()) if (k.matches("a\\d+") && !have.contains(k)) e.remove(k);
            if (again) e.putLong("again", now);
            e.putBoolean("full", !ok).apply();
            Log.i(TAG, "written " + next.size() + ", newly set " + set + (ok ? "" : ", REFUSED by Android"));
        } catch (Throwable t) { Log.w(TAG, "fill: " + t); }
    }

    /** After a notification fired: the next ones move up, also when the app is not opened for days. */
    static void refill(Context c) {
        try {
            NotificationStorage st = new NotificationStorage(c);
            fill(c, new LocalNotificationManager(st, null, c, CapConfig.loadDefault(c)), st);
        } catch (Throwable t) { Log.w(TAG, "refill: " + t); }
    }

    /** Too late to be useful: a call to prayer at a wrong time is worse than none. */
    static boolean old(LocalNotification n) {
        long late = System.currentTimeMillis() - n.getSchedule().getAt().getTime();
        return late > (n.getId() < 7000 ? 30 * MIN : 12 * HOUR);
    }

    /** May this alarm be shown now? Not when it was taken back, moved to another time, or is far too late. */
    static boolean due(Context c, NotificationStorage st, int id) {
        LocalNotification n = st.getSavedNotification(String.valueOf(id));
        if (n == null) { Log.w(TAG, "ghost alarm " + id); return false; }
        if (!dated(n)) return true;
        if (n.getSchedule().getAt().getTime() > System.currentTimeMillis() + MIN) { Log.w(TAG, "alarm of an old time " + id); prefs(c).edit().remove("a" + id).apply(); return false; }
        if (old(n)) { Log.w(TAG, "too late " + id); st.deleteNotification(String.valueOf(id)); return false; }
        return true;
    }

    /** Prayer times go to Android as a real alarm clock: the one kind that battery savers do not put off. */
    static boolean clock(Context c, AlarmManager a, Integer id, Date at, PendingIntent pi) {
        if (id == null || id >= 1000 || !exact(c)) return false;
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        PendingIntent show = open == null ? null : PendingIntent.getActivity(c, 7303, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        a.setAlarmClock(new AlarmManager.AlarmClockInfo(at.getTime(), show), pi);
        return true;
    }
}
