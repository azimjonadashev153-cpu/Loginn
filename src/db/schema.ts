import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const savedPlaces = pgTable(
  "navigator_saved_places",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("session_id", { length: 128 }).notNull(),
    placeKey: varchar("place_key", { length: 128 }).notNull(),
    name: varchar("name", { length: 180 }).notNull(),
    category: varchar("category", { length: 64 }).notNull(),
    address: text("address"),
    latitude: doublePrecision("latitude").notNull(),
    longitude: doublePrecision("longitude").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("saved_place_session_key_idx").on(table.sessionId, table.placeKey),
    index("saved_place_session_idx").on(table.sessionId),
  ],
);

export const routeHistory = pgTable(
  "navigator_route_history",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("session_id", { length: 128 }).notNull(),
    origin: varchar("origin", { length: 180 }).notNull(),
    destination: varchar("destination", { length: 180 }).notNull(),
    mode: varchar("mode", { length: 32 }).default("driving").notNull(),
    distanceKm: doublePrecision("distance_km"),
    durationMinutes: integer("duration_minutes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("route_history_session_idx").on(table.sessionId)],
);

export const userPreferences = pgTable("navigator_user_preferences", {
  sessionId: varchar("session_id", { length: 128 }).primaryKey(),
  theme: varchar("theme", { length: 16 }).default("dark").notNull(),
  language: varchar("language", { length: 8 }).default("en").notNull(),
  soundEnabled: boolean("sound_enabled").default(true).notNull(),
  notificationsEnabled: boolean("notifications_enabled").default(true).notNull(),
  settings: jsonb("settings").$type<Record<string, unknown>>().default({}).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
