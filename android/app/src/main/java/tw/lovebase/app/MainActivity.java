package tw.lovebase.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** 打開 App：輸入一次暗號（小工具才看得到今天誰寫了日記），還有一顆打開基地的按鈕。 */
public class MainActivity extends Activity {
    private TextView status;

    private int dp(float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    private GradientDrawable round(int color, float r) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(r));
        return g;
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        int fg = getColor(R.color.fg), muted = getColor(R.color.w_muted), pink = getColor(R.color.w_pink);

        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        col.setPadding(dp(28), dp(56), dp(28), dp(28));

        LinearLayout pals = new LinearLayout(this);
        pals.setGravity(Gravity.CENTER);
        for (int res : new int[] {R.drawable.p0_happy, R.drawable.heart, R.drawable.p1_happy}) {
            ImageView iv = new ImageView(this);
            iv.setImageResource(res);
            int s = res == R.drawable.heart ? dp(18) : dp(72);
            pals.addView(iv, new LinearLayout.LayoutParams(s, s));
        }
        col.addView(pals);

        TextView title = new TextView(this);
        title.setText("我們的戀愛遊戲基地");
        title.setTextColor(fg);
        title.setTextSize(22);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setPadding(0, dp(12), 0, dp(4));
        col.addView(title);

        TextView days = new TextView(this);
        days.setText("在一起第 " + Math.max(1, Love.days()) + " 天");
        days.setTextColor(pink);
        days.setTextSize(15);
        days.setTypeface(Typeface.DEFAULT_BOLD);
        col.addView(days);

        TextView hint = new TextView(this);
        hint.setText("輸入你們的暗號，桌面小工具才看得到今天誰寫了日記。\n（只存在這支手機裡）");
        hint.setTextColor(muted);
        hint.setTextSize(13);
        hint.setGravity(Gravity.CENTER);
        hint.setPadding(0, dp(28), 0, dp(12));
        col.addView(hint);

        EditText code = new EditText(this);
        code.setHint("暗號");
        code.setSingleLine(true);
        code.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        code.setTextColor(fg);
        code.setHintTextColor(muted);
        code.setBackground(round(getColor(R.color.field), 14));
        code.setPadding(dp(16), dp(12), dp(16), dp(12));
        code.setText(Love.prefs(this).getString("room", ""));
        col.addView(code, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));

        Button save = new Button(this);
        save.setText("儲存");
        save.setAllCaps(false);
        save.setTextColor(0xffffffff);
        save.setTypeface(Typeface.DEFAULT_BOLD);
        save.setBackground(round(pink, 22));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(46));
        lp.topMargin = dp(12);
        col.addView(save, lp);

        status = new TextView(this);
        status.setTextColor(muted);
        status.setTextSize(12);
        status.setGravity(Gravity.CENTER);
        status.setPadding(0, dp(10), 0, 0);
        col.addView(status);

        Button open = new Button(this);
        open.setText("打開基地");
        open.setAllCaps(false);
        open.setTextColor(pink);
        open.setTypeface(Typeface.DEFAULT_BOLD);
        open.setBackground(round(0x00000000, 22));
        LinearLayout.LayoutParams lp2 = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(46));
        lp2.topMargin = dp(24);
        col.addView(open, lp2);

        TextView how = new TextView(this);
        how.setText("加小工具：長按桌面空白處 → 小工具 → 戀愛基地");
        how.setTextColor(muted);
        how.setTextSize(12);
        how.setGravity(Gravity.CENTER);
        how.setPadding(0, dp(16), 0, 0);
        col.addView(how);

        setContentView(col);
        showStatus();

        save.setOnClickListener(v -> {
            String r = code.getText().toString().trim();
            if (!Love.validRoom(r)) {
                status.setText("暗號要 8～64 個字，只能用英文、數字、- 或 _");
                status.setTextColor(pink);
                return;
            }
            Love.prefs(this).edit().putString("room", r).apply();
            InputMethodManager im = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
            if (im != null) im.hideSoftInputFromWindow(code.getWindowToken(), 0);
            status.setTextColor(muted);
            status.setText("存好了，正在更新小工具…");
            LoveWidget.refresh(this, null);
            code.postDelayed(this::showStatus, 2500);
        });
        open.setOnClickListener(v -> startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(Love.SITE))));
    }

    @Override
    protected void onResume() {
        super.onResume();
        LoveWidget.refresh(this, null);
    }

    private void showStatus() {
        long at = Love.prefs(this).getLong("at", 0);
        if (!Love.validRoom(Love.prefs(this).getString("room", ""))) status.setText("還沒設定暗號");
        else if (at == 0) status.setText("還沒成功連上雲端，檢查一下暗號或網路");
        else status.setText("小工具上次更新：" + new SimpleDateFormat("M/d HH:mm", Locale.TAIWAN).format(new Date(at)));
    }
}
