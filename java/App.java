package pk.smaa.taqweem;

import android.app.Application;
import android.content.ContentProvider;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.pm.ProviderInfo;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Build;

/**
 * The phone's WebView borrows fonts (Google Sans, emoji) from Google Play services as soon as it starts and keeps the files open.
 * Android closes every app that is holding such a file when Play services is updated or restarted, which happens every few days.
 * The app does not need those fonts, so the request is answered here with "none" and the phone's own fonts are used.
 */
public class App extends Application {
    private static final String FONTS = "com.google.android.gms.fonts";
    private volatile ContentResolver none;

    private void tell(String w) {
        if (android.os.Looper.myLooper() == android.os.Looper.getMainLooper()) return;
        StringBuilder b = new StringBuilder(w + " " + Thread.currentThread().getName());
        for (StackTraceElement e : new Throwable().getStackTrace()) b.append(" < ").append(e.getClassName()).append('.').append(e.getMethodName()).append('(').append(e.getFileName()).append(':').append(e.getLineNumber()).append(')');
        android.util.Log.i("TQFONT", b.toString());
    }
    @Override public android.content.pm.PackageManager getPackageManager() { tell("PM"); return super.getPackageManager(); }

    @Override public ContentResolver getContentResolver() {
        tell("CR");
        if (Build.VERSION.SDK_INT >= 29) {
            try {
                for (StackTraceElement e : new Throwable().getStackTrace()) {
                    if (e.getClassName().startsWith("android.provider.FontsContract")) {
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
