// Adcash Configuration
export const ADS = {
  enabled: false,
  libSrc: "",
  zones: {
    // Banner zone IDs: disabled for AdSense review compliance
    leaderboard:       { zoneId: "", width: 728, height: 90 },
    "full-display":    { zoneId: "", width: 468, height: 60 },
    "header-300x100":  { zoneId: "", width: 300, height: 100 },
    "wide-skyscraper": { zoneId: "", width: 160, height: 600 },
    skyscraper:        { zoneId: "", width: 120, height: 600 },
    "large-rect":      { zoneId: "", width: 336, height: 280 },
    "medium-rect":     { zoneId: "", width: 300, height: 250 },
    square:            { zoneId: "", width: 250, height: 250 },
    videoSlider:       { zoneId: "", enabled: false }
  }
};
