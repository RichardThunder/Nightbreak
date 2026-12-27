package studio.nightbreak.forge;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
public final class Arena extends Activity {
 private WebView play;
 private void full(){
   getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 public void onCreate(Bundle saved){
   super.onCreate(saved);
   getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
   if(android.os.Build.VERSION.SDK_INT>=28){
     WindowManager.LayoutParams lp=getWindow().getAttributes();
     lp.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;getWindow().setAttributes(lp);
   }
   full();play=new WebView(this);
   play.setBackgroundColor(0xff060b1c);play.setOverScrollMode(View.OVER_SCROLL_NEVER);
   play.setVerticalScrollBarEnabled(false);play.setHorizontalScrollBarEnabled(false);
   WebSettings w=play.getSettings();
   w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);w.setAllowFileAccess(false);w.setAllowContentAccess(false);w.setBlockNetworkLoads(true);
   w.setUseWideViewPort(true);w.setLoadWithOverviewMode(true);w.setMediaPlaybackRequiresUserGesture(false);
   play.setWebViewClient(new WebViewClient());setContentView(play);
   play.loadUrl("file:///android_asset/index.html");
 }
 public void onWindowFocusChanged(boolean v){super.onWindowFocusChanged(v);if(v)full();}
 public void onBackPressed(){
  if(play==null){finish();return;}
  play.evaluateJavascript("typeof back==='function' && !(state==='menu'&&!overlay) ? (back(),draw(),true) : false",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))finish();}});
 }
 protected void onPause(){
   if(play!=null){play.evaluateJavascript("if(typeof tuckedAway==='function'){tuckedAway();draw()}",null);play.onPause();}
   super.onPause();
 }
 protected void onResume(){
   super.onResume();full();
   if(play!=null){play.onResume();play.evaluateJavascript("if(typeof againVisible==='function')againVisible()",null);}
 }
 protected void onDestroy(){if(play!=null){play.destroy();play=null;}super.onDestroy();}
}
