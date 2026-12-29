package com.bendaway.puzzle;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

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

/** Game assets/index.html mein hai. Yeh class us ko dikhati hai aur AdMob chalati hai. */
public class MainActivity extends Activity {
    private WebView web;
    private FrameLayout bar;
    private AdView banner;
    private ConsentInformation consent;
    private boolean pageLoaded, adsStarted, earned;
    private volatile RewardedAd rewarded;
    private volatile RewardedInterstitialAd bonus;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(0x1f, 0x6f, 0x57));

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        web.setBackgroundColor(Color.rgb(0x8f, 0xc4, 0xe8));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Ads(), "AndroidAds");
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        bar = new FrameLayout(this);
        bar.setVisibility(View.GONE);
        root.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // Manzar status bar ke neeche tak jata hai, buttons us se neeche rehte hain.
        root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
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
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, error -> startAds()),
                error -> startAds());
        startAds();
    }

    private void startAds() {
        if (adsStarted || !consent.canRequestAds()) return;
        adsStarted = true;
        new Thread(() -> MobileAds.initialize(this, status -> runOnUiThread(() -> {
            loadBanner();
            loadRewarded();
            loadBonus();
        }))).start();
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
                bar.setVisibility(View.VISIBLE);
            }
        });
        bar.addView(banner, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        banner.loadAd(new AdRequest.Builder().build());
    }

    private void loadRewarded() {
        RewardedAd.load(this, BuildConfig.AD_REWARDED, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedAd ad) {
                rewarded = ad;
            }

            @Override
            public void onAdFailedToLoad(LoadAdError error) {
                rewarded = null;
                web.postDelayed(MainActivity.this::loadRewarded, 60000);
            }
        });
    }

    private void loadBonus() {
        if (BuildConfig.AD_BONUS.isEmpty()) return;
        RewardedInterstitialAd.load(this, BuildConfig.AD_BONUS, new AdRequest.Builder().build(), new RewardedInterstitialAdLoadCallback() {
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
