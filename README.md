# Kolkata Adda: Chai & Roll — Android 앱

콜카타 길거리 음식 노점을 60초 동안 운영하는 캐주얼 아케이드·타이쿤 게임의 Android(Capacitor 8 + WebView) 프로젝트입니다.
앱 이름 `Kolkata Adda: Chai & Roll` · 패키지 `com.kolkataadda.chairoll` · 버전 `1.0.1 (2)` · 언어 영어/벵골어.

- 웹 버전(같은 게임, 광고는 Mock): 저장소 밖 `web-version/` 원본에서 `app/src/main/assets/public/`로 들어와 있습니다.
- 이 저장소는 **비밀 키·서명 파일·토큰을 담지 않습니다.** 업로드 키(keystore)는 저장소 밖에 보관합니다.

## 폴더

| 경로 | 내용 |
|---|---|
| `app/`, `capacitor-libs/`, `*.gradle`, `gradlew` | Android Gradle 프로젝트 (Capacitor 8.7.2, AdMob 8.5.1 라이브러리 소스 포함 — Node.js 불필요) |
| `kolkata-adda.properties` | **앱 설정 단일 파일** — 패키지·버전·개인정보처리방침 URL·AdMob ID 4개 |
| `docs/` | GitHub Pages 공개 페이지 (`privacy.html`, `app-ads.txt`, `index.html`) — 주소 `https://pdy8691-beep.github.io/kolkata-adda/` |
| `store-kit/` | Play 스토어 등록 자산 (아이콘 512, 그래픽 1024×500, 스크린샷, 소개문) |
| `.github/workflows/android-build.yml` | GitHub Actions — `assembleDebug` + `bundleRelease` → APK/AAB 아티팩트 |

## AdMob (2026-12-31 발급, 계정 `pub-9965645151469914`)

| 항목 | 값 |
|---|---|
| 앱 ID | `ca-app-pub-9965645151469914~3552750973` |
| 배너 `kolkata-adda-banner` | `ca-app-pub-9965645151469914/7132903334` |
| 전면 `kolkata-adda-interstitial` | `ca-app-pub-9965645151469914/7925385455` |
| 보상형 `kolkata-adda-rewarded` | `ca-app-pub-9965645151469914/1168405414` |

`config.js`의 `testMode: 'auto'`라서 디버그 빌드는 테스트 광고, 릴리스 빌드는 실제 광고가 나옵니다.
`docs/app-ads.txt`에는 게시자 ID `pub-9965645151469914`가 들어 있습니다.

## 개인정보처리방침

- https://pdy8691-beep.github.io/kolkata-adda/privacy.html (AdMob만 쓰는 기본 버전)
- https://pdy8691-beep.github.io/kolkata-adda/privacy-playtime.html (Firebase Analytics 체류시간 측정을 켤 때 쓰는 버전 — `app/google-services.json`을 넣을 때만 해당)

## 빌드

로컬: JDK 21 + Android SDK(platform 36, build-tools 36.0.0).

```bash
./gradlew assembleDebug bundleRelease
# app/build/outputs/apk/debug/app-debug.apk
# app/build/outputs/bundle/release/app-release-unsigned.aab  (서명 전)
```

GitHub Actions: `main` 푸시 또는 Actions 탭에서 `Android Build (APK / AAB)` 수동 실행 → 아티팩트 `app-debug.apk`, `app-release-unsigned.aab`.
릴리스 AAB는 업로드 키로 서명한 뒤 Play Console에 올립니다(서명 파일은 저장소에 커밋하지 않음).
