import defaultPlaces from "../data/places.json";

const PLACES_KEY = "ceylon-compass-places-v1";
const SETTINGS_KEY = "ceylon-compass-settings-v1";

export const DEFAULT_SETTINGS = {
  heroTitlePrefix: "Discover the",
  heroTitleHighlight: "Right Side",
  heroTitleSuffix: "of Sri Lanka, Every Season",
  heroSubtitle:
    "Two monsoons, one extraordinary island. Instantly uncover sunlit coasts, misty tea mountains, wildlife safaris, and secret hidden gems tailored to your dates.",
  footerTagline:
    "Your season-aware companion for exploring the Pearl of the Indian Ocean — smarter routes, quieter hidden gems, and unforgettable sunsets.",
  usdToLkr: 300,
  adminPin: "ceylon2027",
};

export function loadPlaces() {
  try {
    const raw = localStorage.getItem(PLACES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore */
  }
  return defaultPlaces;
}

export function savePlaces(list) {
  try {
    localStorage.setItem(PLACES_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function resetPlaces() {
  try {
    localStorage.removeItem(PLACES_KEY);
  } catch {
    /* ignore */
  }
  return defaultPlaces;
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(s) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function resetSettings() {
  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    /* ignore */
  }
  return DEFAULT_SETTINGS;
}
