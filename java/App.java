package pk.smaa.taqweem;

import android.app.Application;
import android.content.ContentProvider;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.content.pm.ProviderInfo;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Build;
import android.util.Log;

/**
 * The phone's WebView borrows fonts (Google Sans, emoji) from Google Play services as soon as it starts and keeps the files open.
 * Android closes every app that is holding such a file when Play services is updated or restarted, which happens every few days.
 * The app does not need those fonts, so the request is answered here with "none" and the phone's own fonts are used.
 */
public class App extends Application {
    private static final String FONTS = "com.google.android.gms.fonts";
    private volatile ContentResolver none;

    /** Where this thread last asked for the package manager (background threads of the WebView only). */
    private final ThreadLocal<StackTraceElement[]> last = new ThreadLocal<StackTraceElement[]>();

    /** The callers inside the WebView, or null when it is another thread. */
    private static StackTraceElement[] callers() {
        if (!Thread.currentThread().getName().startsWith("ThreadPool")) return null;
        StackTraceElement[] all = new Throwable().getStackTrace();
        int i = 0;
        while (i < all.length && (all[i].getClassName().startsWith("pk.smaa.taqweem.") || all[i].getClassName().startsWith("android.content.ContextWrapper"))) i++;
        return java.util.Arrays.copyOfRange(all, i, all.length);
    }

    @Override public void onCreate() {
        super.onCreate();
        Report.install(this);
    }

    @Override public PackageManager getPackageManager() {
        if (Build.VERSION.SDK_INT >= 29) last.set(callers());
        return super.getPackageManager();
    }

    /**
     * Looking for fonts is the one place where the same WebView method first asks for the package manager (is Play services there?)
     * and then, in the same call, for the content resolver (give me the font). Only that request gets the empty answer.
     */
    @Override public ContentResolver getContentResolver() {
        if (Build.VERSION.SDK_INT >= 29) {
            try {
                StackTraceElement[] was = last.get(), now = was == null ? null : callers();
                last.remove();
                if (now != null && now.length > 1 && now.length == was.length && now[0].getClassName().equals(was[0].getClassName()) && now[0].getMethodName().equals(was[0].getMethodName())) {
                    boolean same = true;
                    for (int i = 1; i < now.length; i++) same = same && now[i].equals(was[i]);
                    if (same) {
                        ContentResolver r = none;
                        if (r == null) {
                            ProviderInfo i = new ProviderInfo();
                            i.authority = FONTS;
                            i.exported = true;
                            i.applicationInfo = getApplicationInfo();
                            NoFonts p = new NoFonts();
                            p.attachInfo(this, i);
                            none = r = ContentResolver.wrap(p);
                        }
                        Log.i("Taqweem", "fonts from Play services: not needed");
                        return r;
                    }
                }
            } catch (Throwable t) { /* the normal way */ }
        }
        return super.getContentResolver();
    }

    /** Not in the manifest: only used inside this app, has no fonts. */
    private static class NoFonts extends ContentProvider {
        @Override public boolean onCreate() { return true; }
        @Override public Cursor query(Uri u, String[] c, String s, String[] a, String o) { return new MatrixCursor(new String[] { "_id" }); }
        @Override public String getType(Uri u) { return null; }
        @Override public Uri insert(Uri u, ContentValues v) { return null; }
        @Override public int delete(Uri u, String s, String[] a) { return 0; }
        @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
    }
}
