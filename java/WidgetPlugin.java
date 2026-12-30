package pk.smaa.taqweem;

import android.content.Context;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** The app hands the widget the prayer times for the coming days. */
@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        String data = call.getString("data");
        if (data == null) { call.reject("no data"); return; }
        Context ctx = getContext();
        ctx.getSharedPreferences(TaqweemWidget.PREFS, Context.MODE_PRIVATE).edit().putString("data", data).apply();
        TaqweemWidget.updateAll(ctx);
        call.resolve();
    }

    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(getContext());
            int[] ids = m.getAppWidgetIds(new android.content.ComponentName(getContext(), TaqweemWidget.class));
            r.put("count", ids == null ? 0 : ids.length);
            r.put("canPin", android.os.Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported());
        } catch (Throwable t) { r.put("count", 0); r.put("canPin", false); }
        call.resolve(r);
    }

    /** Is the app free from battery optimisation, and may it set exact alarms? (prayer notifications on time) */
    @PluginMethod
    public void power(PluginCall call) {
        JSObject r = new JSObject();
        Context ctx = getContext();
        boolean free = true, exact = true;
        try {
            if (android.os.Build.VERSION.SDK_INT >= 23) {
                android.os.PowerManager pm = (android.os.PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
                free = pm == null || pm.isIgnoringBatteryOptimizations(ctx.getPackageName());
            }
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                android.app.AlarmManager am = (android.app.AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                exact = am == null || am.canScheduleExactAlarms();
            }
        } catch (Throwable t) { /* report as allowed */ }
        r.put("battery", free);
        r.put("exact", exact);
        /* 2 = the app itself keeps within Android's limit of alarms (native/Alarms.java); full = Android still refuses */
        r.put("alarms", 2);
        r.put("full", ctx.getSharedPreferences("smaa.alarms", Context.MODE_PRIVATE).getBoolean("full", false));
        r.put("maker", android.os.Build.MANUFACTURER);
        call.resolve(r);
    }

    /** Ask Android to let the app run in the background (shows the system "Allow" dialog). */
    @PluginMethod
    public void askBattery(PluginCall call) {
        JSObject r = new JSObject();
        Context ctx = getContext();
        try {
            android.content.Intent i = new android.content.Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, android.net.Uri.parse("package:" + ctx.getPackageName()));
            i.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
            r.put("ok", true);
        } catch (Throwable t) {
            try {
                android.content.Intent i = new android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + ctx.getPackageName()));
                i.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(i);
                r.put("ok", true);
            } catch (Throwable t2) { r.put("ok", false); }
        }
        call.resolve(r);
    }

    /** Ask the launcher to place the widget on the home screen (Android 8+, most launchers). */
    @PluginMethod
    public void pin(PluginCall call) {
        JSObject r = new JSObject();
        try {
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(getContext());
                boolean ok = m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new android.content.ComponentName(getContext(), TaqweemWidget.class), null, null);
                r.put("ok", ok);
            } else r.put("ok", false);
        } catch (Throwable t) { r.put("ok", false); }
        call.resolve(r);
    }
}
