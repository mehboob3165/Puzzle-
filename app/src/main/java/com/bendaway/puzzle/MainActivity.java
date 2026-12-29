package com.bendaway.puzzle;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.telephony.TelephonyManager;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

import com.google.ads.mediation.admob.AdMobAdapter;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAd;
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;

/** Game assets/index.html mein hai. Yeh class us ko dikhati hai aur AdMob chalati hai. */
public class MainActivity extends Activity {
    private static final int DARK = Color.rgb(0x15, 0x0b, 0x2c);
    private LinearLayout root;
    private WebView web;
    private FrameLayout bar;
    private AdView banner;
    private ConsentInformation consent;
    private boolean pageLoaded, adsStarted, earned, plainAds, loadingVideo;
    // Ads ka haal: game ki Settings mein nazar aata hai, taake masla foran pata chale.
    private volatile String sConsent = "waiting", sSdk = "not started", sBanner = "-", sVideo = "-";
    private static final List<String> CONSENT_COUNTRIES = Arrays.asList("at", "be", "bg", "hr", "cy", "cz", "dk", "ee", "fi", "fr", "de", "gr", "hu", "ie", "it", "lv", "lt", "lu", "mt", "nl", "pl", "pt", "ro", "sk", "si", "es", "se", "is", "li", "no", "gb", "ch");
    private volatile RewardedAd rewarded;
    private final Runnable retryVideo = this::loadRewarded;
    private volatile RewardedInterstitialAd bonus;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(DARK);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        web.setBackgroundColor(DARK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Ads(), "AndroidAds");
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        bar = new FrameLayout(this);
        bar.setVisibility(View.GONE);
        root.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // Manzar status bar ke neeche tak jata hai, buttons us se neeche rehte hain.
        root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            int top, bottom;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = i.top;
                bottom = i.bottom;
            } else {
                top = in.getSystemWindowInsetTop();
                bottom = in.getSystemWindowInsetBottom();
            }
            v.setPadding(0, 0, 0, bottom);
            if (!pageLoaded) {
                pageLoaded = true;
                web.loadUrl("file:///android_asset/index.html#t=" + top);
            }
            return in;
        });
        setContentView(root);
        askConsent();
    }

    /** Europe waghera mein pehle ijazat ka form dikhana zaroori hai. */
    private void askConsent() {
        consent = UserMessagingPlatform.getConsentInformation(this);
        consent.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
                () -> {
                    sConsent = "ok";
                    UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, error -> {
                        if (error != null) sConsent = "form " + error.getErrorCode() + " " + error.getMessage();
                        startAds();
                    });
                },
                error -> {
                    sConsent = "error " + error.getErrorCode() + " " + error.getMessage();
                    startAds();
                });
        startAds();
        // Jawab hi na aaye to intezar mein atke na rahein.
        web.postDelayed(() -> {
            if ("waiting".equals(sConsent)) sConsent = "no answer";
            startAds();
        }, 8000);
    }

    /** Jahan ijazat ka form qanoonan zaroori hai. Mulk pata na ho to zaroori samjho. */
    private boolean consentCountry() {
        String c = "";
        TelephonyManager t = (TelephonyManager) getSystemService(Context.TELEPHONY_SERVICE);
        if (t != null && t.getNetworkCountryIso() != null) c = t.getNetworkCountryIso();
        if (c.isEmpty()) c = Locale.getDefault().getCountry();
        return c.isEmpty() || CONSENT_COUNTRIES.contains(c.toLowerCase(Locale.ROOT));
    }

    private void startAds() {
        if (adsStarted || isDestroyed()) return;
        if (!consent.canRequestAds()) {
            // Ijazat ki jaanch fail ho aur form zaroori na ho, to saade (bina zaati) ads chalao.
            if ("waiting".equals(sConsent) || "ok".equals(sConsent) || consentCountry()) return;
            plainAds = true;
        }
        adsStarted = true;
        sSdk = "starting";
        new Thread(() -> MobileAds.initialize(this, status -> runOnUiThread(() -> {
            sSdk = "ready " + MobileAds.getVersion();
            loadBanner();
            loadRewarded();
            loadBonus();
        }))).start();
    }

    private AdRequest request() {
        AdRequest.Builder b = new AdRequest.Builder();
        if (plainAds) {
            Bundle extras = new Bundle();
            extras.putString("npa", "1");
            b.addNetworkExtrasBundle(AdMobAdapter.class, extras);
        }
        return b.build();
    }

    private void loadBanner() {
        if (isDestroyed()) return;
        int width = Math.round(getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density);
        banner = new AdView(this);
        banner.setAdUnitId(BuildConfig.AD_BANNER);
        banner.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, width));
        banner.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                sBanner = "ok";
                bar.setVisibility(View.VISIBLE);
            }

            @Override
            public void onAdFailedToLoad(LoadAdError error) {
                sBanner = "error " + error.getCode() + " " + error.getMessage();
                if (bar.getVisibility() != View.VISIBLE) web.postDelayed(() -> {
                    if (!isDestroyed()) banner.loadAd(request());
                }, 60000);
            }
        });
        bar.addView(banner, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        sBanner = "loading";
        banner.loadAd(request());
    }

    private void loadRewarded() {
        if (loadingVideo || rewarded != null || isDestroyed()) return;
        loadingVideo = true;
        sVideo = "loading";
        RewardedAd.load(this, BuildConfig.AD_REWARDED, request(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedAd ad) {
                loadingVideo = false;
                sVideo = "ok";
                rewarded = ad;
            }

            @Override
            public void onAdFailedToLoad(LoadAdError error) {
                loadingVideo = false;
                sVideo = "error " + error.getCode() + " " + error.getMessage();
                rewarded = null;
                web.removeCallbacks(retryVideo);
                web.postDelayed(retryVideo, 60000);
            }
        });
    }

    private void loadBonus() {
        if (BuildConfig.AD_BONUS.isEmpty()) return;
        RewardedInterstitialAd.load(this, BuildConfig.AD_BONUS, request(), new RewardedInterstitialAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedInterstitialAd ad) {
                bonus = ad;
            }

            @Override
            public void onAdFailedToLoad(LoadAdError error) {
                bonus = null;
                web.postDelayed(MainActivity.this::loadBonus, 60000);
            }
        });
    }

    private void finishAd(boolean ok) {
        web.evaluateJavascript("onAd(" + ok + ")", null);
    }

    private FullScreenContentCallback watch(Runnable reload) {
        return new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                finishAd(earned);
                reload.run();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(AdError error) {
                finishAd(false);
                reload.run();
            }
        };
    }

    /** Game ka page isi ke zariye ads mangta hai. */
    private class Ads {
        @JavascriptInterface
        public boolean ready(String kind) {
            return "bonus".equals(kind) ? bonus != null : rewarded != null;
        }

        /** Player ne video maanga lekin tayyar nahi: agle minute ka intezar na karo, abhi mangwao. */
        @JavascriptInterface
        public void load() {
            runOnUiThread(() -> {
                if (adsStarted && sSdk.startsWith("ready")) loadRewarded();
                else startAds();
            });
        }

        /** Neeche ki patti (banner aur system buttons) duniya ke rang mein. */
        @JavascriptInterface
        public void bars(String color) {
            runOnUiThread(() -> {
                int c = Color.parseColor(color);
                root.setBackgroundColor(c);
                if (Build.VERSION.SDK_INT < 35) getWindow().setNavigationBarColor(c);
            });
        }

        @JavascriptInterface
        public boolean isTest() {
            return BuildConfig.DEBUG;
        }

        @JavascriptInterface
        public String status() {
            return "v" + BuildConfig.VERSION_NAME + (BuildConfig.DEBUG ? " TEST ads" : " real ads") + "\nConsent: " + sConsent + (plainAds ? ", plain ads" : "")
                    + "\nAdMob: " + sSdk + "\nBanner: " + sBanner + "\nVideo: " + sVideo;
        }

        @JavascriptInterface
        public void show(String kind) {
            runOnUiThread(() -> {
                earned = false;
                if ("bonus".equals(kind) && bonus != null) {
                    RewardedInterstitialAd ad = bonus;
                    bonus = null;
                    ad.setFullScreenContentCallback(watch(MainActivity.this::loadBonus));
                    ad.show(MainActivity.this, reward -> earned = true);
                } else if ("reward".equals(kind) && rewarded != null) {
                    RewardedAd ad = rewarded;
                    rewarded = null;
                    ad.setFullScreenContentCallback(watch(MainActivity.this::loadRewarded));
                    ad.show(MainActivity.this, reward -> earned = true);
                } else {
                    finishAd(false);
                }
            });
        }

        @JavascriptInterface
        public void privacy() {
            runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(MainActivity.this, error -> { }));
        }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onPause() {
        if (banner != null) banner.pause();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        if (banner != null) banner.resume();
    }

    @Override
    protected void onDestroy() {
        if (banner != null) banner.destroy();
        web.destroy();
        super.onDestroy();
    }
}
