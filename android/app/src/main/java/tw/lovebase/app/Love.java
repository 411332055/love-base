package tw.lovebase.app;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

/** 小工具要的資料：在一起第幾天（手機自己算）、今天兩個人有沒有寫日記（問雲端）。 */
final class Love {
    // 跟網站 app.js 一樣：在一起的第一天、兩個人的名字、雲端專案（網站上本來就公開的設定）
    static final LocalDate LOVE_START = LocalDate.of(2026, 11, 4);
    static final String[] NAMES = {"寒冰", "夏夏"};
    static final String PROJECT = "love-base-eec24";
    static final String API_KEY = BuildKeys.API_KEY;
    static final String SITE = "https://411332055.github.io/love-base/";
    static final ZoneId TW = ZoneId.of("Asia/Taipei");

    private Love() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("love", Context.MODE_PRIVATE);
    }

    /** 暗號：跟網站一樣，8～64 個英文、數字、- 或 _ */
    static boolean validRoom(String r) {
        return r != null && r.matches("[A-Za-z0-9_-]{8,64}");
    }

    static LocalDate today() {
        return LocalDate.now(TW);
    }

    /** 在一起第幾天（第一天算第 1 天） */
    static long days() {
        return ChronoUnit.DAYS.between(LOVE_START, today()) + 1;
    }

    /** 問雲端今天的日記：回傳 [寒冰寫了嗎, 夏夏寫了嗎]；失敗丟例外（就用上次記住的） */
    static boolean[] wroteToday(String room) throws Exception {
        String date = today().toString();
        URL url = new URL("https://firestore.googleapis.com/v1/projects/" + PROJECT
                + "/databases/(default)/documents/rooms/" + room + ":runQuery?key=" + API_KEY);
        JSONObject body = new JSONObject()
                .put("structuredQuery", new JSONObject()
                        .put("from", new JSONArray().put(new JSONObject().put("collectionId", "diary")))
                        .put("where", new JSONObject().put("fieldFilter", new JSONObject()
                                .put("field", new JSONObject().put("fieldPath", "date"))
                                .put("op", "EQUAL")
                                .put("value", new JSONObject().put("stringValue", date)))));
        HttpURLConnection con = (HttpURLConnection) url.openConnection();
        con.setConnectTimeout(8000);
        con.setReadTimeout(8000);
        con.setRequestMethod("POST");
        con.setDoOutput(true);
        con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        try (OutputStream os = con.getOutputStream()) {
            os.write(body.toString().getBytes(StandardCharsets.UTF_8));
        }
        int code = con.getResponseCode();
        if (code != 200) throw new Exception("HTTP " + code);
        String text;
        try (InputStream is = con.getInputStream(); ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
            text = bo.toString("UTF-8");
        }
        boolean[] wrote = new boolean[2];
        JSONArray rows = new JSONArray(text);
        for (int i = 0; i < rows.length(); i++) {
            JSONObject doc = rows.getJSONObject(i).optJSONObject("document");
            if (doc == null) continue;
            JSONObject f = doc.optJSONObject("fields");
            if (f == null) continue;
            // 丟到垃圾桶的（trashed 有值）不算
            JSONObject tr = f.optJSONObject("trashed");
            if (tr != null && !tr.has("nullValue")) continue;
            JSONObject by = f.optJSONObject("by");
            String who = by == null ? "" : by.optString("stringValue", "");
            for (int k = 0; k < 2; k++) if (NAMES[k].equals(who)) wrote[k] = true;
        }
        return wrote;
    }
}
