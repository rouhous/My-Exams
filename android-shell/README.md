# جاهز للاختبارات — Android shell

Thin WebView shell for https. The APK contains no content: the site owns everything,
including the planned offline packs (Service Worker + Cache API).

- Package: `com.rouhous.myexams`
- versionCode: `1` · versionName: `1.0.0`
- minSdk 26 · targetSdk 35
- Permissions: INTERNET only · `usesCleartextTraffic="false"`

## Build (no Gradle needed)

Requires JDK 17 (javac), Android build-tools (aapt2, d8, zipalign, apksigner) and a platform android.jar.

```sh
AJ=/path/to/android-35/android.jar
BT=/path/to/build-tools

$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/app.apk -I $AJ --manifest AndroidManifest.xml -R build/res.zip \
  --java build/gen --auto-add-overlay --min-sdk-version 26 --target-sdk-version 35 \
  --version-code 1 --version-name 1.0.0
javac -encoding UTF-8 --release 11 -cp $AJ -d build/classes $(find java build/gen -name '*.java')
$BT/d8 --min-api 26 --lib $AJ --output build/dex $(find build/classes -name '*.class')
cp build/app.apk build/unsigned.apk && (cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -p -f 4 build/unsigned.apk build/aligned.apk
```

## Signing

The release key is **not** in this repo. It lives outside, at
`~/keys///myexams.rouhous.com/` (alias `myexams-shell.jks`); its password is in the Instinct vault entry
for this app. Sign with:

```sh
$BT/apksigner sign --ks ~/keys///myexams.rouhous.com/ --ks-key-alias myexams-shell.jks \
  --ks-pass file:STORE_PASS_FILE --key-pass file:KEY_PASS_FILE \
  --out myexams:Jahez-LilIktibar-1.0.0.apk build/aligned.apk
```

Never commit the keystore or its password. Keep the same key for every future
version of this package — Android refuses an update signed with a different key.

---

# النسخة الأوفلاين (versionCode 2 · versionName 1.1.0)

الشل + كل الصفحات + بنوك الأسئلة + الصور داخل الحزمة (3.92 ميغا)، **بلا أي mp3**.
الصوت يبقى أونلاين، ومنطق «تنزيل لكل صف/اختبار + حجم قبل التنزيل + حذف» مرحلة ثانية في الصفحة
(Service Worker + Cache API) — موش في الـAPK.

## كيف يشتغل
- الصفحة تتحمّل من الأصل الحقيقي `https://myexams.rouhous.com/`.
- `WebViewClient.shouldInterceptRequest`: أي مسار موجود في `assets/www` يتقرا من الحزمة؛ أي مسار موش
  موجود (mp3، ترخيص، تقدّم) يرجع `null` فيمرّ للشبكة.
- `ServiceWorkerClient` بنفس المنطق: لازم، لأن بعد ما يسيطر Service Worker الموقع، طلباته ما تعدّيش
  على `WebViewClient`.
- `sw.js` **موش** داخل الحزمة: يتحمّل من الشبكة، والـService Worker يتثبت أول مرة يكون فيها نت —
  وهي نفس الحالة اللي فيها تنزيل الصوت. هكذا تحديثات الموقع توصل للتطبيق.

## تحضير `assets/www`
1. خُذ `SHELL` من `https://myexams.rouhous.com/sw.js` (190 مسار) — هذا كل الصفحات والبنوك.
2. زيد كل الصور المشار إليها (webp/png/svg/jpg) — 303 ملف.
3. بلا mp3.

## البناء
```sh
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/app.apk -I $AJ --manifest AndroidManifest.xml -R build/res.zip \
  --java build/gen --min-sdk-version 26 --target-sdk-version 35 --auto-add-overlay
javac -encoding UTF-8 -d build/classes -cp $AJ build/gen/com/rouhous/myexams/R.java \
  java/com/rouhous/myexams/MainActivity.java
$BT/d8 --min-api 26 --lib $AJ --output build/dex $(find build/classes -name '*.class')
cp build/app.apk build/unsigned.apk
zip -q -r -9 build/unsigned.apk assets
cp build/dex/classes.dex . && zip -q build/unsigned.apk classes.dex && rm -f classes.dex
$BT/zipalign -p -f 4 build/unsigned.apk build/aligned.apk
$BT/apksigner sign --ks <keystore> --ks-key-alias myexams --ks-pass file:<pw> --key-pass file:<pw> \
  --out <out>.apk build/aligned.apk
```

ملاحظة: ملف كلمة السر لازم يكون **سطرين** (كلمة المخزن + كلمة المفتاح).

## المفتاح
- Keystore: `myexams-release.jks` — alias `myexams`
- SHA-256: `b50f95e6cd6b7a1d43d8f8a6d31d4cd56df56722a993e972d25ecf258eb0fbd0`
- المفتاح وكلمة السر ما يدخلوش الريبو. كل تحديث بنفس المفتاح وversionCode يزيد.

---

# المرحلة الثالثة (مخطَّطة — ما تبناتش)

إشعار «الفصل الثاني متاح» مع زر تنزيل الملفات الإضافية. بلا FCM وبلا خدمات جوجل وبلا صلاحيات زايدة.

1. ملف صغير على الموقع `content-version.json`: الموسم الحالي (فصل ١ / فصل ٢)، تاريخ التفعيل، وقائمة الحِزم المتاحة بأحجامها.
2. التطبيق يفحصو كي يفتح وكي يرجع للمقدمة (طلب HEAD/GET صغير).
3. إذا الموسم تبدّل ولا فمّا حزمة جديدة: بانر واضح داخل التطبيق + إشعار في النظام **إذا** الطالب فعّل الإشعارات.
4. الزر يوصّل مباشرة لشاشة التنزيل (نفس منطق الحجم/التقدّم/الحذف).
5. ما نطلبوش صلاحية الإشعارات من أول تشغيل — يختارها الطالب في الإعدادات.

الترتيب: بعد مرحلة «تنزيل الصوت لكل صف/اختبار» في الموقع.

## تحديث المحتوى بلا APK جديد (versionCode 3 · 1.2.0)

الصفحة تطلب الملفات المشتركة ببصمة محتواها `?v=<md5-8>`. التطبيق يقارن البصمة المطلوبة
ببصمة الملف داخل الحزمة (ملف `assets/www/_ver.json`):
- متطابقة → يخدم من الحزمة (الأوفلاين كما هو).
- مختلفة أو الملف موش في الحزمة → يرجع `null` فيُجلب من الشبكة.

يعني بعد تثبيت هذا الإصدار، أي ملف نبدّلو على السيرفر توصل بصمته الجديدة في الصفحة،
والتطبيق يجيبو من الشبكة فورًا — بلا حزمة جديدة.

**خطوة بناء إجبارية**: بعد تجهيز `assets/www`، شغّل

```sh
node scripts/build-app-ver-json.mjs assets/www
```

قبل `zip -r build/unsigned.apk assets`، وإلا كل الملفات تُعتبر غير مطابقة (تشتغل من الشبكة برك،
بلا أوفلاين).

## البانر الأصلي (AdMob) — 2026-12-16

الشل صار فيه البانر الأصلي نفسه اللي كان في 1.5.0–1.5.2:

- `java/com/rouhous/myexams/AdsBanner.java` — بانر AdView + موافقة UMP، و يظهر كان إذا
  الصفحة طلبت (setBanner(true)) و الموافقة جاهزة و الرابط داخل اللائحة المسموحة.
- `AndroidManifest.xml` — meta-data باسم `com.google.android.gms.ads.APPLICATION_ID`
  بالقيمة `ca-app-pub-4398872382599598~8611428545`.
- `MainActivity` — `new AdsBanner(this, root, true)` + `addJavascriptInterface(ads, "AndroidAds")`
  + `setUrlAllowed` في onPageStarted/onPageFinished. معرّف البانر
  `ca-app-pub-4398872382599598/7106775183` ثابت في AdsBanner (كان يوصل من BuildConfig في بناء Gradle).
- وجود جسر AndroidAds هو اللي يخلّي `shared/ads.js` في الموقع يتوقّف داخل التطبيق،
  فما يتحمّلش AdSense في الـWebView.

### أثر ذلك على البناء اليدوي

البناء اليدوي (aapt2/javac/d8) ما كانش يحتاج مكتبات إعلانات. تو يحتاج:

- `com.google.android.gms:play-services-ads:24.9.0`
- `com.google.android.ump:user-messaging-platform:3.2.0`
- و التبعيات: play-services-ads-api، play-services-ads-identifier، play-services-basement،
  play-services-base، play-services-tasks، play-services-measurement-sdk-api، annotation.

الطريقة: `classes.jar` من كل AAR في `-cp` لـ javac، و نفس الملفات في d8، و موارد الـAAR
في `aapt2 link -R`، و دمج مانيفستات الـAAR (الأنشطة و الـproviders) مع مانيفستنا.
أسهل طريق: بناء Gradle، لأنه يحلّ التبعيات و يدمج المانيفستات وحده.
