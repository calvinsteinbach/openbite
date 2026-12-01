package io.github.calvinsteinbach.openbite;

import android.content.Context;

/** Versionsname der installierten App (für User-Agent und Anzeige im Profil). */
final class BuildConfigVersion {
    static String NAME = "1.0";

    static void init(Context c) {
        try {
            NAME = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName;
        } catch (Exception ignored) { }
    }

    private BuildConfigVersion() { }
}
