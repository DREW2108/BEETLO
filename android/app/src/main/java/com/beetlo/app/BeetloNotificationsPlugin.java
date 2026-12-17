package com.beetlo.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(
    name = "BeetloNotifications",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class BeetloNotificationsPlugin extends Plugin {

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private Ringtone activePreviewRingtone;
    private Runnable stopPreviewRunnable;

    private boolean hasNotificationPermission() {
        Context context = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
        }
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && nm != null) {
            return nm.areNotificationsEnabled();
        }
        return true;
    }

    @PluginMethod
    public void getSettings(PluginCall call) {
        Context context = getContext();
        SharedPreferences p = BeetloNotificationHelper.prefs(context);
        String toneUri = p.getString(BeetloNotificationHelper.KEY_TONE_URI, "");
        String savedTitle = p.getString(BeetloNotificationHelper.KEY_TONE_TITLE, "");
        String toneTitle = (savedTitle == null || savedTitle.isEmpty())
            ? BeetloNotificationHelper.getToneTitle(context, toneUri)
            : savedTitle;

        JSObject ret = new JSObject();
        ret.put("enabled", p.getBoolean(BeetloNotificationHelper.KEY_ENABLED, false));
        ret.put("hour", p.getInt(BeetloNotificationHelper.KEY_HOUR, 18));
        ret.put("minute", p.getInt(BeetloNotificationHelper.KEY_MINUTE, 0));
        ret.put("title", p.getString(BeetloNotificationHelper.KEY_TITLE, "¡Hora de entrenar con BEETLO!"));
        ret.put("message", p.getString(
            BeetloNotificationHelper.KEY_MESSAGE,
            "Tu escarabajo rinoceronte espera tu sesión de hoy."
        ));
        ret.put("levelUpNotify", p.getBoolean(BeetloNotificationHelper.KEY_LEVEL_UP, true));
        ret.put("toneUri", toneUri);
        ret.put("toneTitle", toneTitle);
        ret.put("permissionGranted", hasNotificationPermission());
        call.resolve(ret);
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (getPermissionState("notifications") == PermissionState.GRANTED) {
                JSObject ret = new JSObject();
                ret.put("granted", true);
                call.resolve(ret);
                return;
            }
            requestPermissionForAlias("notifications", call, "notificationsPermsCallback");
            return;
        }
        JSObject ret = new JSObject();
        ret.put("granted", hasNotificationPermission());
        call.resolve(ret);
    }

    @PermissionCallback
    private void notificationsPermsCallback(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("granted", hasNotificationPermission());
        call.resolve(ret);
    }

    @PluginMethod
    public void listPhoneTones(PluginCall call) {
        Context context = getContext();
        executor.execute(() -> {
            JSArray tones = new JSArray();

            JSObject defaultTone = new JSObject();
            defaultTone.put("title", "Predeterminado del teléfono");
            defaultTone.put("uri", "");
            tones.put(defaultTone);

            try {
                RingtoneManager rm = new RingtoneManager(context);
                rm.setType(RingtoneManager.TYPE_NOTIFICATION);
                Cursor cursor = rm.getCursor();
                if (cursor != null) {
                    int count = cursor.getCount();
                    for (int i = 0; i < count; i++) {
                        try {
                            String title = rm.getRingtone(i).getTitle(context);
                            Uri uri = rm.getRingtoneUri(i);
                            if (uri != null && title != null && !title.trim().isEmpty()) {
                                JSObject item = new JSObject();
                                item.put("title", title.trim());
                                item.put("uri", uri.toString());
                                tones.put(item);
                            }
                        } catch (Exception ignored) {
                            // Skip inaccessible tone entry
                        }
                    }
                }
            } catch (Exception ignored) {
                // Return default + silent fallback if device restricts cursor
            }

            JSObject silentTone = new JSObject();
            silentTone.put("title", "Silencio (sin sonido)");
            silentTone.put("uri", "silent");
            tones.put(silentTone);

            JSObject ret = new JSObject();
            ret.put("tones", tones);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void pickSystemTone(PluginCall call) {
        Context context = getContext();
        String currentUri = call.getString("currentUri", BeetloNotificationHelper.prefs(context).getString(BeetloNotificationHelper.KEY_TONE_URI, ""));

        Intent intent = new Intent(RingtoneManager.ACTION_RINGTONE_PICKER);
        intent.putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, RingtoneManager.TYPE_NOTIFICATION);
        intent.putExtra(RingtoneManager.EXTRA_RINGTONE_TITLE, "Tono de notificación BEETLO");
        intent.putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, true);
        intent.putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, true);

        if ("silent".equals(currentUri)) {
            intent.putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, (Uri) null);
        } else if (currentUri != null && !currentUri.isEmpty()) {
            intent.putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, Uri.parse(currentUri));
        } else {
            intent.putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, Settings.System.DEFAULT_NOTIFICATION_URI);
        }

        startActivityForResult(call, intent, "handleSystemToneResult");
    }

    @ActivityCallback
    private void handleSystemToneResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject ret = new JSObject();
            ret.put("cancelled", true);
            call.resolve(ret);
            return;
        }

        Uri pickedUri;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pickedUri = result.getData().getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI, Uri.class);
        } else {
            @SuppressWarnings("deprecation")
            Uri legacyUri = result.getData().getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI);
            pickedUri = legacyUri;
        }

        String uriString = (pickedUri == null) ? "silent" : pickedUri.toString();
        String title = BeetloNotificationHelper.getToneTitle(getContext(), uriString);

        persistTone(uriString, title);

        JSObject ret = new JSObject();
        ret.put("cancelled", false);
        ret.put("uri", uriString);
        ret.put("title", title);
        call.resolve(ret);
    }

    @PluginMethod
    public void pickAudioFile(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("audio/*");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, intent, "handleAudioFileResult");
    }

    @ActivityCallback
    private void handleAudioFileResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            JSObject ret = new JSObject();
            ret.put("cancelled", true);
            call.resolve(ret);
            return;
        }

        Uri sourceUri = result.getData().getData();
        Context context = getContext();

        executor.execute(() -> {
            try {
                ContentResolver resolver = context.getContentResolver();
                String displayName = resolveDisplayName(resolver, sourceUri);
                String ext = "mp3";
                int dot = displayName.lastIndexOf('.');
                if (dot > 0 && dot < displayName.length() - 1) {
                    ext = displayName.substring(dot + 1).replaceAll("[^a-zA-Z0-9]", "");
                    if (ext.isEmpty()) ext = "mp3";
                }

                File tonesDir = new File(context.getFilesDir(), "tones");
                if (!tonesDir.exists()) {
                    tonesDir.mkdirs();
                }

                File[] oldFiles = tonesDir.listFiles();
                if (oldFiles != null) {
                    for (File f : oldFiles) {
                        f.delete();
                    }
                }

                File destFile = new File(tonesDir, "custom_tone_" + System.currentTimeMillis() + "." + ext);
                try (InputStream in = resolver.openInputStream(sourceUri);
                     FileOutputStream out = new FileOutputStream(destFile)) {
                    if (in == null) {
                        call.reject("No se pudo leer el archivo de audio.");
                        return;
                    }
                    byte[] buffer = new byte[8192];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                    }
                }

                Uri localUri = FileProvider.getUriForFile(
                    context,
                    context.getPackageName() + ".fileprovider",
                    destFile
                );
                String uriString = localUri.toString();
                String cleanTitle = displayName.replaceFirst("\\.[^.]+$", "");
                if (cleanTitle.isEmpty()) cleanTitle = "Audio personalizado";

                persistTone(uriString, cleanTitle);

                JSObject ret = new JSObject();
                ret.put("cancelled", false);
                ret.put("uri", uriString);
                ret.put("title", cleanTitle);
                call.resolve(ret);
            } catch (Exception ex) {
                call.reject("Error al importar el audio del teléfono: " + ex.getMessage());
            }
        });
    }

    private String resolveDisplayName(ContentResolver resolver, Uri uri) {
        try (Cursor cursor = resolver.query(uri, new String[]{ OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) {
                    String name = cursor.getString(idx);
                    if (name != null && !name.trim().isEmpty()) {
                        return name.trim();
                    }
                }
            }
        } catch (Exception ignored) {
            // Fall through
        }
        return "audio_personalizado.mp3";
    }

    private void persistTone(String uriString, String title) {
        Context context = getContext();
        BeetloNotificationHelper.prefs(context)
            .edit()
            .putString(BeetloNotificationHelper.KEY_TONE_URI, uriString)
            .putString(BeetloNotificationHelper.KEY_TONE_TITLE, title)
            .apply();
        BeetloNotificationHelper.ensureChannel(context);
    }

    @PluginMethod
    public void previewTone(PluginCall call) {
        stopActivePreview();
        String uriString = call.getString("uri", "");
        if ("silent".equals(uriString)) {
            call.resolve();
            return;
        }

        Context context = getContext();
        Uri targetUri = (uriString == null || uriString.isEmpty())
            ? Settings.System.DEFAULT_NOTIFICATION_URI
            : Uri.parse(uriString);

        mainHandler.post(() -> {
            try {
                Ringtone ringtone = RingtoneManager.getRingtone(context, targetUri);
                if (ringtone != null) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        ringtone.setAudioAttributes(
                            new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                .build()
                        );
                    }
                    activePreviewRingtone = ringtone;
                    ringtone.play();
                    stopPreviewRunnable = this::stopActivePreview;
                    mainHandler.postDelayed(stopPreviewRunnable, 3500);
                }
                call.resolve();
            } catch (Exception ex) {
                call.reject("No se pudo reproducir el tono.");
            }
        });
    }

    @PluginMethod
    public void stopPreview(PluginCall call) {
        stopActivePreview();
        call.resolve();
    }

    private void stopActivePreview() {
        mainHandler.post(() -> {
            if (stopPreviewRunnable != null) {
                mainHandler.removeCallbacks(stopPreviewRunnable);
                stopPreviewRunnable = null;
            }
            if (activePreviewRingtone != null) {
                try {
                    if (activePreviewRingtone.isPlaying()) {
                        activePreviewRingtone.stop();
                    }
                } catch (Exception ignored) {
                    // Ignore stop error
                }
                activePreviewRingtone = null;
            }
        });
    }

    @PluginMethod
    public void saveAndSchedule(PluginCall call) {
        Context context = getContext();
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        int hour = call.getInt("hour", 18);
        int minute = call.getInt("minute", 0);
        String title = call.getString("title", "¡Hora de entrenar con BEETLO!");
        String message = call.getString("message", "Tu escarabajo rinoceronte espera tu sesión de hoy.");
        boolean levelUpNotify = Boolean.TRUE.equals(call.getBoolean("levelUpNotify", true));
        String toneUri = call.getString("toneUri", "");
        String toneTitle = call.getString("toneTitle", BeetloNotificationHelper.getToneTitle(context, toneUri));

        BeetloNotificationHelper.prefs(context)
            .edit()
            .putBoolean(BeetloNotificationHelper.KEY_ENABLED, enabled)
            .putInt(BeetloNotificationHelper.KEY_HOUR, Math.max(0, Math.min(23, hour)))
            .putInt(BeetloNotificationHelper.KEY_MINUTE, Math.max(0, Math.min(59, minute)))
            .putString(BeetloNotificationHelper.KEY_TITLE, title)
            .putString(BeetloNotificationHelper.KEY_MESSAGE, message)
            .putBoolean(BeetloNotificationHelper.KEY_LEVEL_UP, levelUpNotify)
            .putString(BeetloNotificationHelper.KEY_TONE_URI, toneUri == null ? "" : toneUri)
            .putString(BeetloNotificationHelper.KEY_TONE_TITLE, toneTitle)
            .apply();

        BeetloNotificationHelper.ensureChannel(context);

        if (enabled) {
            BeetloNotificationHelper.scheduleDailyReminder(context);
        } else {
            BeetloNotificationHelper.cancelDailyReminder(context);
        }

        JSObject ret = new JSObject();
        ret.put("saved", true);
        ret.put("permissionGranted", hasNotificationPermission());
        call.resolve(ret);
    }

    @PluginMethod
    public void sendInstantNotification(PluginCall call) {
        if (!hasNotificationPermission()) {
            call.reject("Permiso de notificaciones no concedido.");
            return;
        }
        String title = call.getString("title", "BEETLO");
        String body = call.getString("body", "Notificación de prueba con tu tono seleccionado.");
        int id = call.getInt("id", (int) (System.currentTimeMillis() % 100000));
        BeetloNotificationHelper.showNotification(getContext(), title, body, id);
        call.resolve();
    }

    @PluginMethod
    public void startLiveIsland(PluginCall call) {
        if (!hasNotificationPermission()) {
            call.resolve();
            return;
        }
        String title = call.getString("title", "BEETLO · Entrenando");
        String body = call.getString("body", "Sesión activa");
        int durationSeconds = call.getInt("durationSeconds", 0);
        BeetloNotificationHelper.showLiveIsland(getContext(), title, body, durationSeconds);
        call.resolve();
    }

    @PluginMethod
    public void stopLiveIsland(PluginCall call) {
        BeetloNotificationHelper.stopLiveIsland(getContext());
        call.resolve();
    }
}
