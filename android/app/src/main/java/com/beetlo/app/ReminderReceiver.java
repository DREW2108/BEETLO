package com.beetlo.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        SharedPreferences p = BeetloNotificationHelper.prefs(context);
        if (!p.getBoolean(BeetloNotificationHelper.KEY_ENABLED, false)) {
            return;
        }

        String title = p.getString(BeetloNotificationHelper.KEY_TITLE, "¡Hora de entrenar con BEETLO!");
        String message = p.getString(
            BeetloNotificationHelper.KEY_MESSAGE,
            "Tu escarabajo rinoceronte espera tu sesión de hoy."
        );

        BeetloNotificationHelper.showNotification(context, title, message, 1001);
        BeetloNotificationHelper.scheduleDailyReminder(context);
    }
}
