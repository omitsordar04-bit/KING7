package com.bhoot.maze;
import android.app.Activity; import android.os.Bundle; import android.view.View; import android.webkit.WebView;
public class MainActivity extends Activity{
 protected void onCreate(Bundle b){super.onCreate(b);WebView w=new WebView(this);
  w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);w.getSettings().setAllowFileAccess(true);
  setContentView(w);w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  w.loadUrl("file:///android_asset/index.html");}}
