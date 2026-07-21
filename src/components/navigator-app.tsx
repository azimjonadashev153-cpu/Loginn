"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Ambulance,
  Bell,
  Bot,
  Check,
  ChevronDown,
  CircleParking,
  CloudRain,
  CloudSun,
  Coffee,
  Command,
  Crosshair,
  Droplets,
  Fuel,
  Code2,
  Globe2,
  Heart,
  Hospital,
  Camera,
  Languages,
  LocateFixed,
  Map as MapIcon,
  Menu,
  Mic,
  Moon,
  MoreHorizontal,
  Navigation2,
  Phone,
  Route,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  ThermometerSun,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Wind,
  X,
  Play,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import LiveMap from "@/components/live-map";
import { AmbientBackground, ConnectionNotice, CustomCursor, SplashScreen } from "@/components/navigator-effects";
import { categories, copy, exchangeRates, hourlyWeather, places, prayerTimes, routeModes, type Language, type Place } from "@/lib/navigator-data";

const categoryIcons = { restaurant: UtensilsCrossed, hospital: Hospital, fuel: Fuel, atm: Globe2, parking: CircleParking, coffee: Coffee };
const navItems = ["explore", "routes", "saved", "more"] as const;

type WeatherPayload = {
  current?: { temperature_2m?: number; relative_humidity_2m?: number; apparent_temperature?: number; wind_speed_10m?: number };
  daily?: { sunrise?: string[]; sunset?: string[]; uv_index_max?: number[] };
};

type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: null | ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void);
  onend: null | (() => void);
  onerror: null | (() => void);
};

type RecognitionConstructor = new () => RecognitionLike;

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#top" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="Navigator AI home">
      <span className="brand-mark"><Navigation2 size={19} fill="currentColor" /></span>
      {!compact && <span>NAVIGATOR <b>AI</b></span>}
    </a>
  );
}

function formatSunTime(value?: string) {
  if (!value) return "06:43";
  return value.split("T")[1]?.slice(0, 5) ?? "06:43";
}

export default function NavigatorApp() {
  const [language, setLanguage] = useState<Language>("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sound, setSound] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [activeNav, setActiveNav] = useState<(typeof navItems)[number]>("explore");
  const [selectedCategory, setSelectedCategory] = useState("restaurant");
  const [selectedPlace, setSelectedPlace] = useState(places[0]);
  const [routeMode, setRouteMode] = useState<(typeof routeModes)[number]>("driving");
  const [routing, setRouting] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mapStyle, setMapStyle] = useState("Midnight");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherPayload>({});
  const sessionId = useRef("");
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const t = copy[language];

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const playTone = useCallback(() => {
    if (!sound) return;
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.setValueAtTime(520, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(760, context.currentTime + 0.09);
      gain.gain.setValueAtTime(0.035, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.13);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.14);
    } catch {
      // Sound is a progressive enhancement.
    }
  }, [sound]);

  useEffect(() => {
    const storedTheme = localStorage.getItem("navigator-theme") as "dark" | "light" | null;
    const storedLanguage = localStorage.getItem("navigator-language") as Language | null;
    if (storedTheme === "light" || storedTheme === "dark") setTheme(storedTheme);
    if (storedLanguage && storedLanguage in copy) setLanguage(storedLanguage);
    let id = localStorage.getItem("navigator-session");
    if (!id) {
      id = `nav_${crypto.randomUUID().replaceAll("-", "")}`;
      localStorage.setItem("navigator-session", id);
    }
    sessionId.current = id;
    fetch(`/api/favorites?sessionId=${encodeURIComponent(id)}`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data: { favorites?: Array<{ placeKey: string }> }) => setFavorites(new Set(data.favorites?.map((item) => item.placeKey) ?? [])))
      .catch(() => undefined);
    fetch("/api/weather?lat=41.2995&lng=69.2401")
      .then((response) => response.json())
      .then(setWeather)
      .catch(() => undefined);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("navigator-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("navigator-language", language);
  }, [language]);

  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return places.slice(0, 4);
    return places.filter((place) => `${place.name} ${place.category} ${place.address}`.toLowerCase().includes(normalized)).slice(0, 5);
  }, [query]);

  const toggleFavorite = async (place: Place) => {
    const removing = favorites.has(place.key);
    setFavorites((current) => {
      const next = new Set(current);
      if (removing) next.delete(place.key); else next.add(place.key);
      return next;
    });
    playTone();
    notify(removing ? "Removed from saved places" : `${place.name} saved`);
    if (!sessionId.current) return;
    try {
      const url = removing
        ? `/api/favorites?sessionId=${encodeURIComponent(sessionId.current)}&placeKey=${encodeURIComponent(place.key)}`
        : "/api/favorites";
      const response = await fetch(url, {
        method: removing ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: removing ? undefined : JSON.stringify({ sessionId: sessionId.current, placeKey: place.key, name: place.name, category: place.category, address: place.address, latitude: 41.2995 + place.y / 10000, longitude: 69.2401 + place.x / 10000 }),
      });
      if (!response.ok) throw new Error("Could not sync favorite");
    } catch {
      notify("Saved locally · cloud sync will retry");
    }
  };

  const selectSearchResult = (place: Place) => {
    setSelectedPlace(place);
    setQuery(place.name);
    setSearchOpen(false);
    setRouting(false);
    playTone();
    document.getElementById("live-map")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const beginVoiceSearch = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const browserWindow = window as typeof window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
    const Constructor = browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (!Constructor) {
      setListening(true);
      notify("Voice assistant is listening…");
      window.setTimeout(() => { setListening(false); setQuery("Nearest highly rated restaurant"); setSearchOpen(true); }, 1800);
      return;
    }
    const recognition = new Constructor();
    recognition.lang = language === "uz" ? "uz-UZ" : language === "ru" ? "ru-RU" : "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      setQuery(event.results[0]?.[0]?.transcript ?? "");
      setSearchOpen(true);
      playTone();
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => { setListening(false); notify("Voice search needs microphone access"); };
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const startRoute = () => {
    setRouting(true);
    playTone();
    navigator.vibrate?.(25);
    notify(`Fastest ${routeMode} route ready · ${selectedPlace.eta}`);
  };

  const temperature = Math.round(weather.current?.temperature_2m ?? 23);
  const humidity = Math.round(weather.current?.relative_humidity_2m ?? 42);
  const wind = Math.round(weather.current?.wind_speed_10m ?? 9);

  return (
    <div className="navigator-shell" id="top">
      <AmbientBackground />
      <CustomCursor />
      <SplashScreen />
      <ConnectionNotice />

      <header className="top-nav">
        <div className="nav-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <button key={item} className={activeNav === item ? "active" : ""} onClick={() => { setActiveNav(item); playTone(); }}>
                {item === "explore" ? t.explore : item === "routes" ? t.routes : item === "saved" ? t.saved : t.more}
                {item === "more" && <ChevronDown size={13}/>} 
              </button>
            ))}
          </nav>
          <div className="nav-actions">
            <div className="weather-pill"><CloudSun size={17}/><b>{temperature}°</b><span>Tashkent</span></div>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => notify("You’re all caught up")}><Bell size={18}/>{notifications && <i/>}</button>
            <button className="icon-button theme-button" aria-label="Toggle color theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}</button>
            <button className="avatar-button" aria-label="Open profile" onClick={() => setProfileOpen(!profileOpen)}><span>AK</span><i/></button>
            <button className="mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
          </div>
        </div>
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav className="mobile-nav" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              {navItems.map((item) => <button key={item} onClick={() => { setActiveNav(item); setMobileOpen(false); }}>{item === "explore" ? t.explore : item === "routes" ? t.routes : item === "saved" ? t.saved : t.more}</button>)}
              <button onClick={() => { setSettingsOpen(true); setMobileOpen(false); }}><Settings size={16}/>{t.settings}</button>
            </motion.nav>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {profileOpen && (
            <motion.div className="profile-menu glass-card" initial={{ opacity: 0, y: -8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}>
              <div className="profile-head"><span>AK</span><div><b>Alex Karimov</b><small>alex@navigator.ai</small></div><ShieldCheck size={18}/></div>
              <div className="profile-stats"><span><b>{favorites.size}</b>Places</span><span><b>14</b>Routes</span><span><b>42 km</b>Saved</span></div>
              <button onClick={() => { setSettingsOpen(true); setProfileOpen(false); }}><Settings size={16}/>{t.settings}</button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 }}>
            <p className="eyebrow"><LocateFixed size={14}/>{t.greeting}<span>·</span><i/> Live in Tashkent</p>
            <h1>{t.question}</h1>
            <p className="hero-subline">Navigate smarter with real-time intelligence, crafted around you.</p>
          </motion.div>
          <div className="hero-status" aria-label="Navigator statistics">
            <div><i className="status-ring"><span>96</span></i><p><b>Traffic flow</b><small>Excellent right now</small></p></div>
            <div><Sparkles size={19}/><p><b>AI insights</b><small>12 nearby updates</small></p></div>
          </div>
        </section>

        <section className="search-zone" aria-label="Global search">
          <div className={`global-search ${searchOpen ? "focused" : ""}`}>
            <Search size={22}/>
            <input value={query} onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} placeholder={t.search} aria-label={t.search}/>
            {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search"><X size={15}/></button>}
            <kbd><Command size={12}/> K</kbd>
            <button className={`voice-button ${listening ? "listening" : ""}`} onClick={beginVoiceSearch} aria-label="Voice search"><Mic size={19}/><i/></button>
            <button className="filter-button" aria-label="Search filters"><SlidersHorizontal size={18}/></button>
          </div>
          <AnimatePresence>
            {searchOpen && (
              <motion.div className="search-results glass-card" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <div className="search-result-title"><span><Sparkles size={14}/> Smart suggestions</span><button onClick={() => setSearchOpen(false)}>Close</button></div>
                {searchResults.length ? searchResults.map((place) => (
                  <button key={place.key} onClick={() => selectSearchResult(place)}><span><MapIcon size={17}/></span><div><b>{place.name}</b><small>{place.category} · {place.address}</small></div><em>{place.distance}</em></button>
                )) : <div className="empty-search"><Bot size={22}/><span>Try “nearest café” or “quiet route to the mall”</span></div>}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="category-row" aria-label="Place categories">
            {categories.map((category) => {
              const Icon = categoryIcons[category.key as keyof typeof categoryIcons];
              return <button key={category.key} className={selectedCategory === category.key ? "active" : ""} onClick={() => { setSelectedCategory(category.key); playTone(); }}><Icon size={16}/>{category.label}</button>;
            })}
          </div>
        </section>

        <div id="live-map" className="dashboard-grid">
          <LiveMap places={places} selected={selectedPlace} onSelect={setSelectedPlace} favorites={favorites} onFavorite={toggleFavorite} mode={routeMode} setMode={setRouteMode} onStartRoute={startRoute} routing={routing} liveMapLabel={t.liveMap} startLabel={t.start}/>

          <aside className="right-rail">
            <section className="weather-card glass-card">
              <div className="card-heading"><div><small>{t.weather}</small><h2>Tashkent</h2></div><button aria-label="Weather details"><MoreHorizontal size={18}/></button></div>
              <div className="weather-main">
                <div className="weather-icon"><Sun size={51} fill="currentColor"/><i/></div>
                <div><b>{temperature}<sup>°</sup></b><span>Mostly sunny</span><small>Feels like {Math.round(weather.current?.apparent_temperature ?? 24)}°</small></div>
              </div>
              <div className="weather-stats"><span><Wind size={15}/><b>{wind} km/h</b><small>Wind</small></span><span><Droplets size={15}/><b>{humidity}%</b><small>Humidity</small></span><span><ThermometerSun size={15}/><b>{weather.daily?.uv_index_max?.[0]?.toFixed(1) ?? "5.2"}</b><small>UV index</small></span></div>
              <div className="hourly-strip">
                {hourlyWeather.map((hour, index) => <div className={index === 0 ? "active" : ""} key={hour.time}><small>{hour.time}</small>{hour.icon === "rain" ? <CloudRain/> : hour.icon === "cloud" ? <CloudSun/> : <Sun/>}<b>{index === 0 ? temperature : hour.temp}°</b></div>)}
              </div>
              <div className="sun-row"><span><Sunrise size={17}/><small>Sunrise</small><b>{formatSunTime(weather.daily?.sunrise?.[0])}</b></span><i/><span><Sunset size={17}/><small>Sunset</small><b>{formatSunTime(weather.daily?.sunset?.[0])}</b></span></div>
            </section>

            <section className="ai-card glass-card">
              <div className="ai-orb"><Bot size={22}/><i/></div>
              <div><small>NAVIGATOR AI</small><b>How can I guide you?</b><span>Ask about routes, places, traffic or weather.</span></div>
              <button onClick={() => { setQuery("Find a scenic route with less traffic"); setSearchOpen(true); playTone(); }} aria-label="Ask Navigator AI"><Zap size={18}/></button>
            </section>
          </aside>
        </div>

        <section className="nearby-section" id="nearby">
          <div className="section-heading"><div><span className="section-icon"><Crosshair size={17}/></span><div><h2>{t.nearby}</h2><p>Curated in real time from your location</p></div></div><button>{t.seeAll}<span>→</span></button></div>
          <div className="place-grid">
            {places.slice(0, 4).map((place, index) => (
              <motion.article className="place-card glass-card" key={place.key} whileHover={{ y: -5 }} onClick={() => { setSelectedPlace(place); document.getElementById("live-map")?.scrollIntoView({ behavior: "smooth" }); }}>
                <div className={`place-cover place-cover-${index + 1}`}><span>{place.category}</span><button onClick={(event) => { event.stopPropagation(); toggleFavorite(place); }} aria-label={`Save ${place.name}`}><Heart size={17} fill={favorites.has(place.key) ? "currentColor" : "none"}/></button><i>{place.distance}</i></div>
                <div className="place-body"><div><h3>{place.name}</h3><span><Star size={13} fill="currentColor"/>{place.rating}<small>({128 + index * 73})</small></span></div><p>{place.address}</p><footer><span className={place.open ? "open" : "closed"}>{place.open ? t.open : t.closed}</span><span>{place.eta} away</span></footer></div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="insight-grid">
          <article className="prayer-card glass-card">
            <div className="card-heading"><div><small>{t.prayer}</small><h2>Today in Tashkent</h2></div><span className="moon-icon"><Moon size={19} fill="currentColor"/></span></div>
            <div className="next-prayer"><div><small>NEXT PRAYER</small><b>Asr</b><span>in 2h 14m</span></div><strong>16:21</strong></div>
            <div className="prayer-list">{prayerTimes.map((prayer) => <span className={prayer.name === "Asr" ? "active" : ""} key={prayer.name}><small>{prayer.name}</small><b>{prayer.time}</b></span>)}</div>
            <button className="qibla-button"><Navigation2 size={15}/> Qibla · 240° SW <span>Open compass →</span></button>
          </article>

          <article className="currency-card glass-card">
            <div className="card-heading"><div><small>{t.currency}</small><h2>Central Bank rates</h2></div><button aria-label="Currency settings"><MoreHorizontal size={18}/></button></div>
            <div className="rates-list">{exchangeRates.map((rate) => <div key={rate.code}><span>{rate.symbol}</span><p><b>{rate.code} / UZS</b><small>1 {rate.code}</small></p><strong>{rate.rate}</strong><em className={rate.trend.startsWith("+") ? "up" : "down"}>{rate.trend}</em></div>)}</div>
            <button className="converter-button">Open currency converter <span>↗</span></button>
          </article>

          <article className="emergency-card glass-card">
            <div className="emergency-glow"/><div className="sos-icon"><Ambulance size={24}/><i/></div>
            <small>{t.emergency}</small><h2>Help is always nearby.</h2><p>Instantly share your live position with emergency services and trusted contacts.</p>
            <div className="emergency-actions"><button onClick={() => notify("SOS hold-to-activate safety enabled")}><Phone size={17} fill="currentColor"/> Call 112</button><button onClick={() => notify("Live location copied securely")}><Send size={17}/> Share location</button></div>
            <span className="safety-note"><ShieldCheck size={14}/> Your location is end-to-end protected</span>
          </article>
        </section>

        <footer className="footer">
          <Brand/><p>Intelligent navigation for a more connected world.</p>
          <div className="footer-links"><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#contact">Contact</a></div>
          <div className="social-links"><a href="https://t.me" aria-label="Telegram"><Send size={17}/></a><a href="https://github.com" aria-label="GitHub"><Code2 size={17}/></a><a href="https://instagram.com" aria-label="Instagram"><Camera size={17}/></a><a href="https://youtube.com" aria-label="YouTube"><Play size={17}/></a></div>
          <small>© 2026 Navigator AI. Built for the journey ahead.</small>
        </footer>
      </main>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <button className="active"><MapIcon/><span>{t.explore}</span></button><button><Route/><span>{t.routes}</span></button><button className="mobile-main-action" onClick={() => document.querySelector<HTMLInputElement>(".global-search input")?.focus()}><Search/></button><button><Heart/><span>{t.saved}</span></button><button onClick={() => setSettingsOpen(true)}><Settings/><span>{t.settings}</span></button>
      </nav>

      <button className="floating-settings" onClick={() => setSettingsOpen(true)} aria-label="Open settings"><Settings size={19}/></button>

      <AnimatePresence>
        {settingsOpen && (
          <>
            <motion.button className="drawer-backdrop" aria-label="Close settings" onClick={() => setSettingsOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}/>
            <motion.aside className="settings-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 260 }}>
              <div className="drawer-head"><div><small>NAVIGATOR AI</small><h2>{t.settings}</h2></div><button onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X/></button></div>
              <section><label>Appearance</label><div className="theme-options"><button className={theme === "dark" ? "active" : ""} onClick={() => setTheme("dark")}><Moon/> {t.dark}{theme === "dark" && <Check/>}</button><button className={theme === "light" ? "active" : ""} onClick={() => setTheme("light")}><Sun/> {t.light}{theme === "light" && <Check/>}</button></div></section>
              <section><label>{t.language}</label><div className="language-options">{(["en", "uz", "ru"] as Language[]).map((item) => <button key={item} className={language === item ? "active" : ""} onClick={() => setLanguage(item)}><Languages/>{item === "en" ? "English" : item === "uz" ? "O‘zbekcha" : "Русский"}{language === item && <Check/>}</button>)}</div></section>
              <section><label>{t.mapStyle}</label><div className="map-style-options">{["Midnight", "Satellite", "Minimal"].map((style) => <button key={style} className={mapStyle === style ? "active" : ""} onClick={() => setMapStyle(style)}><i className={`style-${style.toLowerCase()}`}/><span>{style}</span>{mapStyle === style && <Check/>}</button>)}</div></section>
              <section className="toggle-list"><label>Preferences</label><button onClick={() => setSound(!sound)}><span>{sound ? <Volume2/> : <VolumeX/>}<p><b>{t.sound}</b><small>Subtle tactile feedback</small></p></span><i className={sound ? "on" : ""}/></button><button onClick={() => setNotifications(!notifications)}><span><Bell/><p><b>{t.notifications}</b><small>Traffic and safety alerts</small></p></span><i className={notifications ? "on" : ""}/></button></section>
              <div className="drawer-security"><ShieldCheck/><div><b>Privacy by design</b><small>Your precise location stays on this device unless you choose to share it.</small></div></div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && <motion.div className="app-toast" initial={{ opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}><Check size={15}/>{toast}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
