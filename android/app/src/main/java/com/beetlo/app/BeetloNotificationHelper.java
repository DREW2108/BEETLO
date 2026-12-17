package com.beetlo.app;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;
import java.util.Calendar;
import java.util.List;

public final class BeetloNotificationHelper {

    public static final String PREFS_NAME = "beetlo_notifications";
    public static final String KEY_ENABLED = "enabled";
    public static final String KEY_HOUR = "hour";
    public static final String KEY_MINUTE = "minute";
    public static final String KEY_TITLE = "title";
    public static final String KEY_MESSAGE = "message";
    public static final String KEY_LEVEL_UP = "level_up_notify";
    public static final String KEY_TONE_URI = "tone_uri";
    public static final String KEY_TONE_TITLE = "tone_title";

    private static final String CHANNEL_PREFIX = "beetlo_reminders_";
    private static final String LIVE_CHANNEL_ID = "beetlo_live_island";
    private static final int REMINDER_REQUEST_CODE = 4201;
    private static final int LIVE_ISLAND_NOTIFICATION_ID = 4202;

    private BeetloNotificationHelper() {}

    public static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static String getToneTitle(Context context, String uriString) {
        if ("silent".equals(uriString)) {
            return "Silencio";
        }
        if (uriString == null || uriString.isEmpty()) {
            return "Tono predeterminado del teléfono";
        }
        try {
            Ringtone ringtone = RingtoneManager.getRingtone(context, Uri.parse(uriString));
            if (ringtone != null) {
                String title = ringtone.getTitle(context);
                if (title != null && !title.trim().isEmpty()) {
                    return title.trim();
                }
            }
        } catch (Exception ignored) {
            // Fall through to default label
        }
        return "Tono personalizado";
    }

    public static String ensureChannel(Context context) {
        SharedPreferences p = prefs(context);
        String toneUri = p.getString(KEY_TONE_URI, "");
        String key = (toneUri == null || toneUri.isEmpty()) ? "default" : toneUri;
        String channelId = CHANNEL_PREFIX + Integer.toHexString(key.hashCode());

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return channelId;
        }

        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) {
            return channelId;
        }

        try {
            List<NotificationChannel> existing = nm.getNotificationChannels();
            for (NotificationChannel ch : existing) {
                if (ch.getId().startsWith(CHANNEL_PREFIX) && !ch.getId().equals(channelId)) {
                    nm.deleteNotificationChannel(ch.getId());
                }
            }
        } catch (Exception ignored) {
            // Ignore cleanup failure
        }

        if (nm.getNotificationChannel(channelId) != null) {
            return channelId;
        }

        NotificationChannel channel = new NotificationChannel(
            channelId,
            "Recordatorios BEETLO",
            NotificationManager.IMPORTANCE_HIGH
        );
        channel.setDescription("Recordatorios de entrenamiento y avisos de evolución en BEETLO.");
        channel.enableVibration(true);
        channel.enableLights(true);

        if ("silent".equals(toneUri)) {
            channel.setSound(null, null);
        } else {
            Uri soundUri = (toneUri == null || toneUri.isEmpty())
                ? Settings.System.DEFAULT_NOTIFICATION_URI
                : Uri.parse(toneUri);

            if (soundUri != null && (context.getPackageName() + ".fileprovider").equals(soundUri.getAuthority())) {
                try {
                    context.grantUriPermission(
                        "com.android.systemui",
                        soundUri,
                        Intent.FLAG_GRANT_READ_URI_PERMISSION
                    );
                } catch (Exception ignored) {
                    // Best effort grant
                }
            }

            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            channel.setSound(soundUri, attrs);
        }

        nm.createNotificationChannel(channel);
        return channelId;
    }

    public static void showNotification(Context context, String title, String body, int notificationId) {
        String channelId = ensureChannel(context);

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
            context,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String safeTitle = (title == null || title.trim().isEmpty())
            ? "¡Hora de entrenar con BEETLO!"
            : title.trim();
        String safeBody = (body == null || body.trim().isEmpty())
            ? "Tu escarabajo rinoceronte espera tu sesión de hoy."
            : body.trim();

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_stat_beetlo)
            .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_launcher))
            .setContentTitle(safeTitle)
            .setContentText(safeBody)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(safeBody))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setColor(0xFFD4AF37)
            .setAutoCancel(true)
            .setContentIntent(contentIntent);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            String toneUri = prefs(context).getString(KEY_TONE_URI, "");
            if ("silent".equals(toneUri)) {
                builder.setSound(null);
            } else if (toneUri != null && !toneUri.isEmpty()) {
                builder.setSound(Uri.parse(toneUri));
            } else {
                builder.setSound(Settings.System.DEFAULT_NOTIFICATION_URI);
            }
        }

        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify(notificationId, builder.build());
        }
    }

    public static void scheduleDailyReminder(Context context) {
        SharedPreferences p = prefs(context);
        boolean enabled = p.getBoolean(KEY_ENABLED, false);
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return;

        Intent intent = new Intent(context, ReminderReceiver.class);
        PendingIntent pendingIntent = PendingIntent.getBroadcast(
            context,
            REMINDER_REQUEST_CODE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        alarmManager.cancel(pendingIntent);
        if (!enabled) return;

        int hour = p.getInt(KEY_HOUR, 18);
        int minute = p.getInt(KEY_MINUTE, 0);

        Calendar target = Calendar.getInstance();
        target.set(Calendar.HOUR_OF_DAY, hour);
        target.set(Calendar.MINUTE, minute);
        target.set(Calendar.SECOND, 0);
        target.set(Calendar.MILLISECOND, 0);

        if (target.getTimeInMillis() <= System.currentTimeMillis()) {
            target.add(Calendar.DAY_OF_YEAR, 1);
        }

        long triggerAt = target.getTimeInMillis();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (alarmManager.canScheduleExactAlarms()) {
                alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent);
            } else {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent);
            }
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent);
        } else {
            alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent);
        }
    }

    public static void cancelDailyReminder(Context context) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return;
        Intent intent = new Intent(context, ReminderReceiver.class);
        PendingIntent pendingIntent = PendingIntent.getBroadcast(
            context,
            REMINDER_REQUEST_CODE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        alarmManager.cancel(pendingIntent);
    }

    public static void showLiveIsland(Context context, String title, String body, int durationSeconds) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(LIVE_CHANNEL_ID) == null) {
            NotificationChannel liveChannel = new NotificationChannel(
                LIVE_CHANNEL_ID,
                "Actividad en vivo BEETLO",
                NotificationManager.IMPORTANCE_LOW
            );
            liveChannel.setDescription("Muestra tu entrenamiento o temporizador activo en la isla dinámica.");
            liveChannel.setSound(null, null);
            liveChannel.enableVibration(false);
            nm.createNotificationChannel(liveChannel);
        }

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
            context,
            1,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, LIVE_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_beetlo)
            .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_launcher))
            .setContentTitle(title != null && !title.isEmpty() ? title : "BEETLO · Entrenando")
            .setContentText(body != null ? body : "")
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setColor(0xFFD4AF37)
            .setContentIntent(contentIntent);

        if (durationSeconds > 0) {
            long endMs = System.currentTimeMillis() + (durationSeconds * 1000L);
            builder.setWhen(endMs)
                .setUsesChronometer(true);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                builder.setChronometerCountDown(true);
            }
        } else {
            builder.setWhen(System.currentTimeMillis())
                .setUsesChronometer(true);
        }

        nm.notify(LIVE_ISLAND_NOTIFICATION_ID, builder.build());
    }

    public static void stopLiveIsland(Context context) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.cancel(LIVE_ISLAND_NOTIFICATION_ID);
        }
    }
}
