package com.rouhous.myexams;

import android.app.Activity;
import android.content.res.Configuration;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.util.Log;
import android.widget.FrameLayout;

import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.ump.ConsentForm;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * بانر AdMob أصلي (AdView) داخل شل الويب.
 *
 * قواعد هذا الصف:
 *  - ما يظهرش البانر إلا إذا: الصفحة طلبت ذلك (setBanner(true)) + الموافقة (UMP) جاهزة
 *    + الرابط الحالي داخل اللائحة المسموحة.
 *  - الصفحة هي اللي تقرّر متى: لائحة الشاشات المسموحة مكتوبة في صفحة الموقع (app-ads.js)،
 *    والشل يعرض/يخفي فورًا عند إشارة الجسر.
 *  - عند أي شيت/نافذة منبثقة في الصفحة، الصفحة تنادي setBanner(false).
 *  - معرّفات الإعلانات: مكانها الوحيد build.gradle (ext.ads) وتوصل هنا عبر BuildConfig.
 */
public class AdsBanner {

    /** معرّف وحدة البانر — يُقرأ من build.gradle (ext.ads.banner). */
    /* معرّف وحدة البانر. في بناء Gradle كان يوصل من build.gradle عبر BuildConfig؛
       الشل يُبنى بـ aapt2/javac/d8 بلا BuildConfig، فالثابت مكتوب هنا. */
    public static final String BANNER_UNIT = "ca-app-pub-4398872382599598/7106775183";

    private final Activity act;
    private final ViewGroup root;
    private final FrameLayout holder;
    private AdView adView;
    private boolean pageWants;
    private boolean consentOk = false;
    private boolean personalized = false;
    private boolean loaded = false;
    private boolean urlAllowed = true;
    private int bottomInset = 0;
    private boolean sdkReady = false;
    private int requests = 0, loads = 0;
    private String lastError = "-";
    private int shownHeightPx = 0;
    /** ارتفاع المساحة المحجوزة الثابت (بكسل) — نفس الارتفاع في كل الصفحات. */
    private int reservedPx = 0;

    public AdsBanner(Activity activity, ViewGroup webParent, boolean defaultOn) {
        this.act = activity;
        this.root = webParent;
        this.pageWants = defaultOn;
        holder = new FrameLayout(activity);
        holder.setBackgroundColor(0xFFEDEDED);
        DisplayMetrics dm0 = activity.getResources().getDisplayMetrics();
        reservedPx = Math.round(adaptiveSize().getHeight() * dm0.density);
        if (reservedPx <= 0) reservedPx = Math.round(56 * dm0.density);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, reservedPx, Gravity.BOTTOM);
        root.addView(holder, lp);
        // المساحة محجوزة من أول لحظة: لا تزحزح ولا تختفي حين لا يصل إعلان.
        holder.setVisibility(View.VISIBLE);
        root.post(() -> reserveSpace(true));
        MobileAds.initialize(activity, status -> {
            sdkReady = true;
            Log.i("MEJ_ADS", "SDK initialized: " + status.getAdapterStatusMap().keySet());
            act.runOnUiThread(this::apply);
        });
        requestConsent();
    }

    // ── الموافقة (UMP) ──────────────────────────────────────────────
    private void requestConsent() {
        final ConsentInformation ci = UserMessagingPlatform.getConsentInformation(act);
        ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
        ci.requestConsentInfoUpdate(act, params,
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(act, formError -> {
                    consentOk = consentAllows(ci);
                    Log.i("MEJ_ADS", "consent form done. error=" + (formError == null ? "none" : formError.getErrorCode()) + " canRequestAds=" + ci.canRequestAds() + " status=" + ci.getConsentStatus());
                    apply();
                }),
                requestError -> {
                    consentOk = consentAllows(ci);
                    Log.w("MEJ_ADS", "consent update failed: " + requestError.getErrorCode() + " " + requestError.getMessage() + " status=" + ci.getConsentStatus());
                    apply();
                });
    }

    /**
     * الموافقة تسمح بالإعلانات إذا أكّد SDK ذلك، أو إذا كان البلد لا يتطلب نموذج موافقة
     * (الحالة UNKNOWN أو NOT_REQUIRED). الحالة REQUIRED وحدها تمنع الطلب.
     */
    private boolean consentAllows(ConsentInformation ci) {
        if (ci.canRequestAds()) return true;
        return ci.getConsentStatus() != ConsentInformation.ConsentStatus.REQUIRED;
    }

    /** زر «خيارات الخصوصية» في إعدادات التطبيق. */
    public void showPrivacyOptions() {
        act.runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(act, formError -> {
            consentOk = UserMessagingPlatform.getConsentInformation(act).canRequestAds();
            apply();
        }));
    }

    // ── العرض ──────────────────────────────────────────────────────
    private void apply() {
        // المساحة محجوزة دائماً وبثبات الارتفاع في كل الصفحات؛ الشاشة لا تتزحزح.
        holder.setVisibility(View.VISIBLE);
        // البانر يجلس فوق شريط النظام (الإيماءات) لا تحته.
        FrameLayout.LayoutParams hp = (FrameLayout.LayoutParams) holder.getLayoutParams();
        if (hp.bottomMargin != bottomInset) {
            hp.bottomMargin = bottomInset;
            holder.setLayoutParams(hp);
        }
        reserveSpace(true);
        if (adView == null && consentOk) createView();
        if (consentOk && !loaded && adView != null) {
            loaded = true;
            requests++;
            Log.i("MEJ_ADS", "request #" + requests + " unit=" + BANNER_UNIT);
            adView.loadAd(buildRequest());
        }
    }

    private void createView() {
        adView = new AdView(act);
        adView.setAdUnitId(BANNER_UNIT);
        adView.setAdSize(adaptiveSize());
        adView.setAdListener(new com.google.android.gms.ads.AdListener() {
            @Override public void onAdLoaded() {
                loads++;
                lastError = "-";
                Log.i("MEJ_ADS", "onAdLoaded #" + loads);
                reserveSpace(true);
            }
            @Override public void onAdFailedToLoad(com.google.android.gms.ads.LoadAdError e) {
                lastError = "code=" + e.getCode() + " domain=" + e.getDomain() + " msg=" + e.getMessage();
                Log.w("MEJ_ADS", "onAdFailedToLoad " + lastError);
                // المساحة تبقى محجوزة (فراغ رمادي) حتى لو ما لقيش إعلان: لا تتزحزح الشاشة.
                loaded = false;
                holder.setVisibility(View.VISIBLE);
                reserveSpace(true);
            }
        });
        holder.addView(adView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private AdSize adaptiveSize() {
        DisplayMetrics dm = act.getResources().getDisplayMetrics();
        int widthDp = Math.round(dm.widthPixels / dm.density);
        AdSize s = AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(act, widthDp);
        if (s == null) s = AdSize.BANNER;
        return s;
    }

    /** يحرّر مساحة البانر من الويب فيو حتى لا يغطّي الشريط السفلي للموقع. */
    private void reserveSpace(boolean on) {
        View web = root.getChildAt(0);
        if (web == null) return;
        ViewGroup.LayoutParams lp = web.getLayoutParams();
        if (!(lp instanceof FrameLayout.LayoutParams)) return;
        FrameLayout.LayoutParams f = (FrameLayout.LayoutParams) lp;
        int h = 0;
        if (on) {
            h = reservedPx > 0 ? reservedPx : shownHeightPx;
        }
        int target = h + bottomInset;
        if (f.bottomMargin != target) {
            f.bottomMargin = target;
            web.setLayoutParams(f);
        }
        if (on) shownHeightPx = h;
    }

    /** إعلانات مخصّصة أو غير مخصّصة — إشارة الخصوصية الحديثة في AdMob SDK. */
    private void applyPersonalization() {
        RequestConfiguration cfg = new RequestConfiguration.Builder()
                .setPublisherPrivacyPersonalizationState(personalized
                        ? RequestConfiguration.PublisherPrivacyPersonalizationState.ENABLED
                        : RequestConfiguration.PublisherPrivacyPersonalizationState.DISABLED)
                .build();
        MobileAds.setRequestConfiguration(cfg);
    }

    private AdRequest buildRequest() {
        applyPersonalization();
        return new AdRequest.Builder().build();
    }

    public void onConfigurationChanged(Configuration cfg) {
        if (adView != null) {
            adView.setAdSize(adaptiveSize());
            loaded = false;
            apply();
        }
    }

    public void destroy() {
        if (adView != null) { adView.destroy(); adView = null; }
    }

    // ── الجسر مع صفحة الموقع ────────────────────────────────────────
    /** ارتفاع شريط النظام السفلي (إيماءة/أزرار) حتى لا يغطّي البانر ولا المحتوى. */
    public void setBottomInset(final int px) {
        act.runOnUiThread(() -> {
            if (bottomInset == px) return;
            bottomInset = px;
            holder.setPadding(0, 0, 0, 0);
            reserveSpace(holder.getVisibility() == View.VISIBLE);
        });
    }

    @JavascriptInterface public void setBanner(final boolean on) {
        act.runOnUiThread(() -> { pageWants = on; apply(); });
    }
    @JavascriptInterface public boolean isApp() { return true; }

    /** لون ترويسة الصفحة حتى تمتد تحت شريط الحالة بلا فراغ أبيض. */
    @JavascriptInterface public void setTopColor(final String css) {
        act.runOnUiThread(() -> {
            Integer c = parseCssColor(css);
            if (c != null) root.setBackgroundColor(c);
        });
    }

    private static Integer parseCssColor(String css) {
        if (css == null) return null;
        try {
            String s = css.trim();
            if (s.startsWith("#")) return android.graphics.Color.parseColor(s);
            if (s.startsWith("rgb")) {
                String[] p = s.replaceAll("[^0-9.,]", "").split(",");
                if (p.length < 3) return null;
                int r = Math.round(Float.parseFloat(p[0]));
                int g = Math.round(Float.parseFloat(p[1]));
                int b = Math.round(Float.parseFloat(p[2]));
                float a = p.length > 3 ? Float.parseFloat(p[3]) : 1f;
                return android.graphics.Color.argb(Math.round(a * 255), r, g, b);
            }
        } catch (Exception ignored) { }
        return null;
    }

    /** حالة الإعلانات كنص — تُعرض في «إعدادات الإعلانات» كدليل من الجهاز. */
    @JavascriptInterface public String status() {
        return "sdk=" + (sdkReady ? "ready" : "not-ready")
                + " | consent=" + (consentOk ? "ok" : "blocked")
                + " | wants=" + pageWants
                + " | url=" + (urlAllowed ? "allowed" : "blocked")
                + " | visible=" + (holder.getVisibility() == View.VISIBLE)
                + " | requests=" + requests
                + " | loads=" + loads
                + " | last=" + lastError;
    }
    /** الشل يحدّدها من الرابط الحالي (لائحة مسارات مسموحة). */
    public void setUrlAllowed(final boolean on) {
        act.runOnUiThread(() -> { if (urlAllowed == on) return; urlAllowed = on; if (!on) loaded = false; apply(); });
    }
    @JavascriptInterface public boolean bannerVisible() { return holder.getVisibility() == View.VISIBLE; }
    @JavascriptInterface public void setPersonalized(final boolean on) {
        act.runOnUiThread(() -> {
            personalized = on;
            loaded = false;
            applyPersonalization();
            if (adView != null) { holder.removeView(adView); adView.destroy(); adView = null; }
            apply();
        });
    }
    @JavascriptInterface public boolean isPersonalized() { return personalized; }
    @JavascriptInterface public void openPrivacyOptions() { showPrivacyOptions(); }
}
