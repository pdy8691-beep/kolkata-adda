package com.kolkataadda.chairoll;

import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    private static long lastRestart = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(CardFilePlugin.class);   // 자랑하기 그림 저장
        // 메모리가 적은 폰에서는 앱이 뒤에 있는 동안 웹 화면 프로세스만 꺼질 수 있다. 그대로 두면 앱이 비정상 종료되므로 화면을 새로 만든다.
        // 코인과 날짜는 판이 끝날 때마다 저장돼 있어 그대로 이어진다. 30초 안에 되풀이되면 시스템에 맡긴다.
        bridgeBuilder.addWebViewListener(
            new WebViewListener() {
                @Override
                public boolean onRenderProcessGone(WebView webView, RenderProcessGoneDetail detail) {
                    long now = SystemClock.elapsedRealtime();
                    if (lastRestart != 0 && now - lastRestart < 30000) {
                        return false;
                    }
                    lastRestart = now;
                    recreate();
                    return true;
                }
            }
        );
        super.onCreate(savedInstanceState);
        // 폰의 글자 크기를 크게 해 두어도 게임 화면이 어긋나지 않게 한다
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().getSettings().setTextZoom(100);
        }
    }
}
