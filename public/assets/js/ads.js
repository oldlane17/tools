// ads.js — Adcash loader gated by Google Tag Manager consent (oldlane_cookie_consent)

(function() {
  const ADS_CONFIG = {
    enabled: true,
    libSrc: "//acscdn.com/script/aclib.js",
    zones: {
      leaderboard:       { zoneId: "TODO", width: 728, height: 90 },
      "full-display":    { zoneId: "TODO", width: 468, height: 60 },
      "header-300x100":  { zoneId: "TODO", width: 300, height: 100 },
      "wide-skyscraper": { zoneId: "TODO", width: 160, height: 600 },
      skyscraper:        { zoneId: "TODO", width: 120, height: 600 },
      "large-rect":      { zoneId: "TODO", width: 336, height: 280 },
      "medium-rect":     { zoneId: "TODO", width: 300, height: 250 },
      square:            { zoneId: "TODO", width: 250, height: 250 },
      videoSlider:       { zoneId: "12449470", enabled: true }
    }
  };

  function consentGiven() {
    try {
      const stored = localStorage.getItem("oldlane_cookie_consent");
      if (!stored) return false;
      const prefs = JSON.parse(stored);
      return Boolean(prefs && prefs.marketing);
    } catch {
      return false;
    }
  }

  window.loadAdcash = function() {
    if (!ADS_CONFIG.enabled || !consentGiven()) return;
    if (document.getElementById("aclib")) return;

    const script = document.createElement("script");
    script.id = "aclib";
    script.type = "text/javascript";
    script.src = ADS_CONFIG.libSrc;
    script.async = true;
    script.onerror = () => {};
    script.onload = () => {
      initBannerSlots();
    };
    document.head.appendChild(script);
  };

  function initBannerSlots() {
    if (!window.aclib) return;
    const slots = document.querySelectorAll(".ad-slot[data-ad]");
    slots.forEach(slot => {
      const adKey = slot.dataset.ad;
      const zone = ADS_CONFIG.zones[adKey];
      if (zone && zone.zoneId && zone.zoneId !== "TODO") {
        try {
          if (typeof window.aclib.runBanner === "function") {
            window.aclib.runBanner({
              zoneId: zone.zoneId,
              container: slot
            });
          }
        } catch (e) {}
      }
    });
  }

  window.maybeRunVideoSlider = function() {
    const VS_SESSION_KEY = "olt_vs_shown";
    const zoneCfg = ADS_CONFIG.zones.videoSlider;

    if (!ADS_CONFIG.enabled || !zoneCfg.enabled) return;
    if (sessionStorage.getItem(VS_SESSION_KEY)) return;
    if (!consentGiven() || !window.aclib || typeof window.aclib.runVideoSlider !== "function") return;
    if (window.innerWidth < 480) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const active = document.activeElement;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;

    try {
      sessionStorage.setItem(VS_SESSION_KEY, "1");
      window.aclib.runVideoSlider({ zoneId: zoneCfg.zoneId });
    } catch (e) {}
  };

  let hasScrolled50 = false;
  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0 && (window.scrollY / docHeight) >= 0.5) {
      hasScrolled50 = true;
    }
  }, { passive: true });

  setTimeout(() => {
    const isToolPage = document.body.dataset.videoslider === "true";
    if (isToolPage && hasScrolled50) {
      window.maybeRunVideoSlider();
    }
  }, 20000);

  window.addEventListener("load", () => {
    if (consentGiven()) {
      window.loadAdcash();
    }
  });
})();
