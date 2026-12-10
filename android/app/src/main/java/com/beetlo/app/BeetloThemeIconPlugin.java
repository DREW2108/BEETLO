package com.beetlo.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.LinkedHashMap;
import java.util.Map;

@CapacitorPlugin(name = "BeetloThemeIcon")
public class BeetloThemeIconPlugin extends Plugin {

    private static final Map<String, String> ALIASES = new LinkedHashMap<>();

    static {
        ALIASES.put("gold", "com.beetlo.app.LauncherGold");
        ALIASES.put("white", "com.beetlo.app.LauncherWhite");
        ALIASES.put("purple", "com.beetlo.app.LauncherPurple");
        ALIASES.put("blue", "com.beetlo.app.LauncherBlue");
        ALIASES.put("green", "com.beetlo.app.LauncherGreen");
        ALIASES.put("pink", "com.beetlo.app.LauncherPink");
        ALIASES.put("orange", "com.beetlo.app.LauncherOrange");
        ALIASES.put("neongold", "com.beetlo.app.LauncherNeongold");
    }

    @PluginMethod
    public void setLauncherTheme(PluginCall call) {
        String requested = call.getString("theme", "gold");
        if (!ALIASES.containsKey(requested)) {
            requested = "gold";
        }

        Context context = getContext();
        PackageManager pm = context.getPackageManager();
        String targetClass = ALIASES.get(requested);

        for (String aliasClass : ALIASES.values()) {
            ComponentName component = new ComponentName(context, aliasClass);
            int desiredState = aliasClass.equals(targetClass)
                ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;

            if (pm.getComponentEnabledSetting(component) != desiredState) {
                pm.setComponentEnabledSetting(
                    component,
                    desiredState,
                    PackageManager.DONT_KILL_APP
                );
            }
        }

        JSObject ret = new JSObject();
        ret.put("theme", requested);
        call.resolve(ret);
    }
}
