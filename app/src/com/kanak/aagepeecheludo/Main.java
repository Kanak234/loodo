package com.kanak.aagepeecheludo;
import android.app.Activity; import android.os.Bundle; import android.view.WindowManager; import android.webkit.ValueCallback; import android.webkit.WebView;
/* App ka khol: poora khel web/ folder ke HTML/JS mein hai, yeh use ek WebView mein kholta hai. Internet ki ijazat maangi hi nahi gayi. */
public class Main extends Activity {
  private WebView w;
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);     // baari sochte waqt screen band na ho
    w = new WebView(this); w.setBackgroundColor(0xff4a1326);
    w.getSettings().setJavaScriptEnabled(true); w.getSettings().setDomStorageEnabled(true);   // naam aur adhoora khel yaad rahe
    w.getSettings().setMediaPlaybackRequiresUserGesture(false); w.getSettings().setTextZoom(100); w.setOverScrollMode(2);
    setContentView(w); w.loadUrl("file:///android_asset/index.html");
  }
  @Override protected void onPause() { super.onPause(); w.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
  /* Back: khel se menu, menu se bahar. */
  @Override public void onBackPressed() { w.evaluateJavascript("window.appBack?appBack():false", new ValueCallback<String>() { public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); } }); }
}
