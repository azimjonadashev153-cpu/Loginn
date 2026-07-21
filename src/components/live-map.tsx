"use client";

import { motion } from "framer-motion";
import {
  Bike,
  Bus,
  Car,
  ChevronDown,
  Clock3,
  Compass,
  Crosshair,
  Heart,
  Layers3,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Share2,
  Sparkles,
  Star,
  TrafficCone,
  Footprints,
} from "lucide-react";
import type { Place } from "@/lib/navigator-data";
import { routeModes } from "@/lib/navigator-data";

const modeIcons = { driving: Car, walking: Footprints, cycling: Bike, transport: Bus };

type Props = {
  places: Place[];
  selected: Place;
  onSelect: (place: Place) => void;
  favorites: Set<string>;
  onFavorite: (place: Place) => void;
  mode: (typeof routeModes)[number];
  setMode: (mode: (typeof routeModes)[number]) => void;
  onStartRoute: () => void;
  routing: boolean;
  liveMapLabel: string;
  startLabel: string;
};

export default function LiveMap({ places, selected, onSelect, favorites, onFavorite, mode, setMode, onStartRoute, routing, liveMapLabel, startLabel }: Props) {
  return (
    <section className="map-card glass-card" aria-label="Interactive map of Tashkent">
      <div className="map-canvas">
        <svg className="map-art" viewBox="0 0 900 570" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="water" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--map-water-a)"/><stop offset="1" stopColor="var(--map-water-b)"/></linearGradient>
            <filter id="routeGlow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <pattern id="blocks" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M3 3H47V42H3z" fill="none" stroke="var(--map-grid)" strokeWidth="1"/></pattern>
          </defs>
          <rect width="900" height="570" fill="var(--map-base)" />
          <rect width="900" height="570" fill="url(#blocks)" opacity=".42" />
          <path d="M-20 440C132 405 156 475 308 436S537 358 674 401 800 493 930 434V620H-20Z" fill="url(#water)" opacity=".68"/>
          <g className="map-parks">
            <path d="M60 74l125-18 47 91-66 62-122-51z"/><path d="M645 52l150 36 20 103-111 37-83-75z"/><path d="M566 329l88-23 76 64-32 85-119-16z"/>
          </g>
          <g className="map-roads major">
            <path d="M-25 154C132 123 262 200 404 172S660 65 925 118"/>
            <path d="M99-20c33 117 90 177 179 250s145 189 175 360"/>
            <path d="M768-20c-94 111-124 195-185 282S447 408 387 590"/>
            <path d="M-20 330c168-17 264-88 413-66s302 118 527 70"/>
          </g>
          <g className="map-roads minor">
            <path d="M24 247c164-10 284 89 441 80s255-88 433-76"/><path d="M228-10c-5 141 53 221 25 360s-94 170-77 240"/><path d="M505-10c30 133-37 200-2 309s113 172 111 291"/><path d="M25 495c156-52 303-8 444-39s269-91 442-54"/><path d="M27 47c94 72 210 79 304 41s238-71 343-18 144 105 234 102"/>
          </g>
          <g className="map-buildings">
            {Array.from({ length: 34 }, (_, i) => {
              const x = 30 + ((i * 113) % 820);
              const y = 35 + ((i * 79) % 450);
              return <rect key={i} x={x} y={y} width={24 + (i % 4) * 7} height={13 + (i % 3) * 8} rx="3" transform={`rotate(${(i % 5) * 8 - 15} ${x} ${y})`} />;
            })}
          </g>
          <motion.path
            className="route-shadow"
            d="M390 385C407 342 371 300 411 261S512 247 542 202s26-81 84-111"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: routing ? 0.9 : 2.2, ease: "easeInOut" }}
          />
          <motion.path
            className="route-line"
            d="M390 385C407 342 371 300 411 261S512 247 542 202s26-81 84-111"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: routing ? 0.9 : 2.2, ease: "easeInOut" }}
            filter="url(#routeGlow)"
          />
        </svg>

        <div className="map-topbar">
          <div className="live-badge"><i /> {liveMapLabel}</div>
          <div className="map-location-title">
            <strong>Tashkent, Uzbekistan</strong><span>41.2995° N, 69.2401° E</span>
          </div>
          <button className="map-select-btn" aria-label="Change map view"><Layers3 size={16} /> <span>Midnight</span><ChevronDown size={14}/></button>
        </div>

        <div className="map-tools map-tools-left">
          <button aria-label="Zoom in"><Plus size={18}/></button>
          <button aria-label="Zoom out"><Minus size={18}/></button>
        </div>
        <div className="map-tools map-tools-right">
          <button aria-label="Compass"><Compass size={19}/></button>
          <button aria-label="Center current location"><Crosshair size={19}/></button>
          <button aria-label="Traffic layer"><TrafficCone size={18}/></button>
        </div>

        {places.map((place, index) => (
          <button
            key={place.key}
            className={`map-pin ${selected.key === place.key ? "selected" : ""}`}
            style={{ left: `${place.x}%`, top: `${place.y}%` }}
            onClick={() => onSelect(place)}
            aria-label={`Select ${place.name}`}
          >
            <span><MapPin size={index === 4 ? 19 : 16} fill="currentColor" /></span>
            {selected.key === place.key && <motion.b initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{place.name}</motion.b>}
          </button>
        ))}

        <div className="current-location" style={{ left: "43.3%", top: "68%" }} aria-label="Your location"><i/><span><Navigation size={16} fill="currentColor"/></span></div>

        <motion.div className="place-popover" key={selected.key} initial={{ opacity: 0, y: 8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
          <div className="place-photo" aria-hidden="true"><span>{selected.category.slice(0, 1)}</span><i/></div>
          <div className="place-popover-copy"><small>{selected.category} · {selected.distance}</small><strong>{selected.name}</strong><span><Star size={12} fill="currentColor"/> {selected.rating} · {selected.open ? "Open now" : "Closed"}</span></div>
          <button onClick={() => onFavorite(selected)} aria-label={favorites.has(selected.key) ? "Remove from favorites" : "Save place"} className={favorites.has(selected.key) ? "saved" : ""}><Heart size={17} fill={favorites.has(selected.key) ? "currentColor" : "none"}/></button>
        </motion.div>

        <div className="route-console">
          <div className="route-modes" aria-label="Travel mode">
            {routeModes.map((routeMode) => {
              const Icon = modeIcons[routeMode];
              return <button key={routeMode} className={mode === routeMode ? "active" : ""} onClick={() => setMode(routeMode)} aria-label={routeMode}><Icon size={17}/></button>;
            })}
          </div>
          <div className="route-summary">
            <span className="route-a">A</span>
            <div><small>Your location</small><strong>Amir Temur Square</strong></div>
            <i />
            <span className="route-b">B</span>
            <div><small>Destination</small><strong>{selected.name}</strong></div>
          </div>
          <div className="route-metrics"><span><b>{selected.distance}</b> distance</span><span><b>{selected.eta}</b> ETA</span><span><b>12:46</b> arrival</span></div>
          <button className={`start-route magnetic ${routing ? "routing" : ""}`} onClick={onStartRoute}>
            {routing ? <Sparkles size={18}/> : <Navigation size={18} fill="currentColor"/>}
            {routing ? "Route ready" : startLabel}
          </button>
          <button className="share-route" aria-label="Share route"><Share2 size={17}/></button>
          {routing && <motion.div className="routing-progress" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.8 }} />}
        </div>

        <div className="map-eta-float"><Clock3 size={14}/><span>Light traffic</span><b>Save 6 min</b></div>
      </div>
    </section>
  );
}
