import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

// Auth.js requires: id, name, email, emailVerified, image
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "timestamp" }),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }),
});

// Auth.js + @auth/drizzle-adapter: PK composta (provider, provider_account_id) — obrigatória para o adapter SQLite.
export const accounts = sqliteTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    // eslint-disable-next-line camelcase
    refresh_token: text("refresh_token"),
    // eslint-disable-next-line camelcase
    access_token: text("access_token"),
    // eslint-disable-next-line camelcase
    expires_at: integer("expires_at"),
    // eslint-disable-next-line camelcase
    token_type: text("token_type"),
    scope: text("scope"),
    // eslint-disable-next-line camelcase
    id_token: text("id_token"),
    // eslint-disable-next-line camelcase
    session_state: text("session_state"),
  },
  (t) => ({
    compoundKey: primaryKey({ columns: [t.provider, t.providerAccountId] }),
  }),
);

export const entries = sqliteTable(
  "entries",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["exercise", "water"] }).notNull(),
    description: text("description").notNull(),
    date: text("date").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
    edited: integer("edited", { mode: "boolean" }).notNull().default(false),
    pendingSync: integer("pending_sync", { mode: "boolean" })
      .notNull()
      .default(false),
  },
  (t) => [index("idx_entries_user_date").on(t.userId, t.date)]
);

export const weights = sqliteTable(
  "weights",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    weight: real("weight").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [
    index("idx_weights_user_date").on(t.userId, t.date),
    uniqueIndex("uq_weights_user_date").on(t.userId, t.date),
  ]
);

export type User = typeof users.$inferSelect;
export type Entry = typeof entries.$inferSelect;
export type EntryType = "exercise" | "water";

export const WATER_DESCRIPTION = "Água";
export type Weight = typeof weights.$inferSelect;

export const weightGoals = sqliteTable("weight_goals", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  targetKg: real("target_kg").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export type WeightGoal = typeof weightGoals.$inferSelect;

/** Agregado diário Mi Fitness / Health Connect. Não misturar com `entries` (AD-006). */
export const HEALTH_SOURCE_MI_FITNESS = "com.xiaomi.wearable";

export const healthDays = sqliteTable(
  "health_days",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    source: text("source").notNull(),
    steps: integer("steps"),
    activeKcal: real("active_kcal"),
    hrMinBpm: integer("hr_min_bpm"),
    hrMaxBpm: integer("hr_max_bpm"),
    sleepMinutes: integer("sleep_minutes"),
    sleepLightMinutes: integer("sleep_light_minutes"),
    sleepDeepMinutes: integer("sleep_deep_minutes"),
    sleepAwakeMinutes: integer("sleep_awake_minutes"),
    sleepNapMinutes: integer("sleep_nap_minutes"),
    sessionsJson: text("sessions_json").notNull().default("[]"),
    recordIdsJson: text("record_ids_json").notNull().default("[]"),
    syncedAt: integer("synced_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_health_days_user_date_source").on(
      t.userId,
      t.date,
      t.source
    ),
  ]
);

export type HealthDay = typeof healthDays.$inferSelect;

export const healthDeviceTokens = sqliteTable("health_device_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  revokedAt: integer("revoked_at", { mode: "timestamp" }),
});

export type HealthDeviceToken = typeof healthDeviceTokens.$inferSelect;
