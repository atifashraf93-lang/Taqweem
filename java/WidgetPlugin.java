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
