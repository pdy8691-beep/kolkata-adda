package com.kolkataadda.chairoll;

import android.net.Uri;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

/**
 * 자랑하기 그림을 앱 임시 폴더(cache/share)에 저장하고 파일 주소를 돌려준다.
 * 공유 창은 @capacitor/share 가 연다. 늘 같은 이름으로 덮어쓰므로 파일이 쌓이지 않는다.
 */
@CapacitorPlugin(name = "CardFile")
public class CardFilePlugin extends Plugin {

    private static final int MAX_CHARS = 4000000;

    @PluginMethod
    public void save(PluginCall call) {
        String data = call.getString("data");
        if (data == null || data.isEmpty() || data.length() > MAX_CHARS) {
            call.reject("no picture");
            return;
        }
        try {
            byte[] bytes = Base64.decode(data, Base64.DEFAULT);
            File dir = new File(getContext().getCacheDir(), "share");
            if (!dir.isDirectory() && !dir.mkdirs()) {
                call.reject("no folder");
                return;
            }
            File file = new File(dir, "kolkata-adda.jpg");
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(bytes);
            }
            JSObject result = new JSObject();
            result.put("uri", Uri.fromFile(file).toString());
            call.resolve(result);
        } catch (Exception ex) {
            call.reject("save failed");
        }
    }
}
