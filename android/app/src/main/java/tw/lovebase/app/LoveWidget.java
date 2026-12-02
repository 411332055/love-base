package tw.lovebase.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.view.View;
import android.widget.RemoteViews;

import java.time.ZonedDateTime;

/**
 * 桌面 2×2 小工具：兩個小人＋在一起第 N 天。
 * 寫了今天日記的人開心＋打勾，還沒寫的在睡覺。
 * 每 30 分鐘、每天半夜、點小人的時候都會重新問一次雲端；點天數打開基地。
 */
public class LoveWidget extends AppWidgetProvider {
    static final String REFRESH = "tw.lovebase.app.REFRESH";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        refresh(c, goAsync());
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (REFRESH.equals(i.getAction())) refresh(c, goAsync());
        else super.onReceive(c, i);
    }

    /** 先用記住的狀態畫一次（馬上有東西），再去雲端問，問到了再畫一次 */
    static void refresh(Context c, PendingResult pr) {
        Context app = c.getApplicationContext();
        drawAll(app);
        scheduleMidnight(app);
        String room = Love.prefs(app).getString("room", "");
        if (!Love.validRoom(room)) {
            if (pr != null) pr.finish();
            return;
        }
        new Thread(() -> {
            try {
                boolean[] w = Love.wroteToday(room);
                Love.prefs(app).edit()
                        .putString("day", Love.today().toString())
                        .putBoolean("w0", w[0])
                        .putBoolean("w1", w[1])
                        .putLong("at", System.currentTimeMillis())
                        .apply();
                drawAll(app);
            } catch (Exception e) {
                // 沒網路之類的：保留上次的，下次再試
            } finally {
                if (pr != null) pr.finish();
            }
        }).start();
    }

    static void drawAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, LoveWidget.class));
        if (ids.length == 0) return;
        SharedPreferences p = Love.prefs(c);
        boolean hasRoom = Love.validRoom(p.getString("room", ""));
        // 記住的狀態只算「今天」的：過了半夜就重新從睡覺開始
        boolean sameDay = Love.today().toString().equals(p.getString("day", ""));
        boolean w0 = sameDay && p.getBoolean("w0", false), w1 = sameDay && p.getBoolean("w1", false);

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_small);
        v.setTextViewText(R.id.n, String.valueOf(Math.max(1, Love.days())));
        v.setImageViewResource(R.id.p0, w0 ? R.drawable.p0_happy : R.drawable.p0_sleepy);
        v.setImageViewResource(R.id.p1, w1 ? R.drawable.p1_happy : R.drawable.p1_sleepy);
        v.setViewVisibility(R.id.c0, w0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.c1, w1 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.hint, hasRoom ? View.GONE : View.VISIBLE);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        // 點小人：重新問一次（還沒設暗號就打開設定）
        PendingIntent onPals = hasRoom
                ? PendingIntent.getBroadcast(c, 1, new Intent(c, LoveWidget.class).setAction(REFRESH), flags)
                : PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), flags);
        // 點天數：打開基地（有加到主畫面的話會直接開那個）
        PendingIntent onDays = PendingIntent.getActivity(c, 3,
                new Intent(Intent.ACTION_VIEW, Uri.parse(Love.SITE)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), flags);
        v.setOnClickPendingIntent(R.id.pals, onPals);
        v.setOnClickPendingIntent(R.id.days, onDays);
        v.setOnClickPendingIntent(R.id.hint, onPals);
        m.updateAppWidget(ids, v);
    }

    /** 過了半夜天數要 +1、兩個人重新睡覺：排一個半夜 0:01 的更新 */
    static void scheduleMidnight(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long at = ZonedDateTime.now(Love.TW).toLocalDate().plusDays(1).atTime(0, 1).atZone(Love.TW).toInstant().toEpochMilli();
        PendingIntent pi = PendingIntent.getBroadcast(c, 4, new Intent(c, LoveWidget.class).setAction(REFRESH),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.set(AlarmManager.RTC, at, pi);
    }
}
