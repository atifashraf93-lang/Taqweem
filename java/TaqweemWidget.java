package pk.smaa.taqweem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Home-screen widget: next prayer with a live countdown, the five prayer times, Hijri date and city.
 * The app computes the times (same method, offsets and city as inside the app) for the coming days and
 * stores them; the widget only reads them, so it works with the app closed and uses no battery.
 */
public class TaqweemWidget extends AppWidgetProvider {
    static final String PREFS = "taqweem_widget";
    static final String ACTION_TICK = "pk.smaa.taqweem.WIDGET_TICK";
    private static final int[] NAME_IDS = { R.id.wn0, R.id.wn1, R.id.wn2, R.id.wn3, R.id.wn4 };
    private static final int[] TIME_IDS = { R.id.wt0, R.id.wt1, R.id.wt2, R.id.wt3, R.id.wt4 };
    private static final int[] CELL_IDS = { R.id.wc0, R.id.wc1, R.id.wc2, R.id.wc3, R.id.wc4 };
    private static final int GOLD = Color.parseColor("#E9C46A"), TEXT = Color.parseColor("#F3EFE4"), MUTED = Color.parseColor("#A9BDB6");

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) { updateAll(ctx); }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        String a = intent.getAction();
        if (ACTION_TICK.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a)) updateAll(ctx);
    }

    @Override
    public void onDisabled(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tickIntent(ctx));
    }

    static PendingIntent tickIntent(Context ctx) {
        Intent i = new Intent(ctx, TaqweemWidget.class).setAction(ACTION_TICK);
        return PendingIntent.getBroadcast(ctx, 7301, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void updateAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, TaqweemWidget.class));
            if (ids == null || ids.length == 0) return;
            long next = 0;
            RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.taqweem_widget);
            Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
            if (open != null) v.setOnClickPendingIntent(R.id.wroot, PendingIntent.getActivity(ctx, 7302, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            next = fill(ctx, v);
            for (int id : ids) mgr.updateAppWidget(id, v);
            schedule(ctx, next);
        } catch (Throwable t) { /* never crash the launcher */ }
    }

    /** Fills the views; returns when the widget should next refresh (ms), or 0. */
    private static long fill(Context ctx, RemoteViews v) throws Exception {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String raw = sp.getString("data", null);
        long now = System.currentTimeMillis();
        if (raw == null) { empty(v, "تقویم کھولیں تاکہ اوقات آ جائیں"); return 0; }
        JSONObject j = new JSONObject(raw);
        JSONArray days = j.getJSONArray("days");
        /* the next prayer across all stored days */
        int nd = -1, np = -1;
        for (int d = 0; d < days.length() && nd < 0; d++) {
            JSONArray p = days.getJSONObject(d).getJSONArray("p");
            for (int k = 0; k < p.length(); k++) if (p.getJSONArray(k).getLong(1) > now) { nd = d; np = k; break; }
        }
        if (nd < 0) { empty(v, "اوقات پرانے ہو گئے، تقویم ایک بار کھولیں"); return 0; }
        JSONObject day = days.getJSONObject(nd);
        JSONArray p = day.getJSONArray("p");
        JSONArray nx = p.getJSONArray(np);
        long at = nx.getLong(1);
        /* the day that is "today" for the Hijri line: the one whose first prayer has started */
        String hijri = day.optString("h", "");
        for (int d = 0; d < days.length(); d++) { JSONObject o = days.getJSONObject(d); if (o.getJSONArray("p").getJSONArray(0).getLong(1) <= now) hijri = o.optString("h", hijri); }

        v.setViewVisibility(R.id.wbody, View.VISIBLE);
        v.setViewVisibility(R.id.wempty, View.GONE);
        v.setTextViewText(R.id.wnext, nx.getString(0));
        v.setTextViewText(R.id.wnextt, nx.getString(2));
        v.setTextViewText(R.id.wcity, j.optString("city", ""));
        v.setTextViewText(R.id.whijri, hijri);
        if (Build.VERSION.SDK_INT >= 24) {
            v.setViewVisibility(R.id.wcount, View.VISIBLE);
            v.setChronometer(R.id.wcount, SystemClock.elapsedRealtime() + (at - now), null, true);
            v.setChronometerCountDown(R.id.wcount, true);
        } else v.setViewVisibility(R.id.wcount, View.GONE);
        for (int k = 0; k < 5; k++) {
            boolean has = k < p.length(), on = has && k == np;
            v.setViewVisibility(CELL_IDS[k], has ? View.VISIBLE : View.GONE);
            if (!has) continue;
            JSONArray it = p.getJSONArray(k);
            v.setTextViewText(NAME_IDS[k], it.getString(0));
            v.setTextViewText(TIME_IDS[k], it.getString(2));
            v.setTextColor(NAME_IDS[k], on ? GOLD : MUTED);
            v.setTextColor(TIME_IDS[k], on ? GOLD : TEXT);
        }
        return at;
    }

    private static void empty(RemoteViews v, String msg) {
        v.setViewVisibility(R.id.wbody, View.GONE);
        v.setViewVisibility(R.id.wempty, View.VISIBLE);
        v.setTextViewText(R.id.wempty, msg);
    }

    /** Refresh right after the next prayer starts, and at least every 30 minutes. */
    private static void schedule(Context ctx, long next) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long now = System.currentTimeMillis(), when = now + 30 * 60000L;
        if (next > now && next + 1500 < when) when = next + 1500;
        PendingIntent pi = tickIntent(ctx);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC, when, pi);
            else if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC, when, pi);
            else am.setExact(AlarmManager.RTC, when, pi);
        } catch (Throwable t) { try { am.set(AlarmManager.RTC, when, pi); } catch (Throwable ignore) { /* ignore */ } }
    }
}
