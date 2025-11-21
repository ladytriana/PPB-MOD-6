// config.js

import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra ?? {};

// --- Konfigurasi Sebelumnya ---
export const BACKEND_URL = extra.backendUrl;
export const MQTT_BROKER_URL = extra.mqtt?.brokerUrl;
export const MQTT_TOPIC = extra.mqtt?.topic;

// --- Konfigurasi Baru untuk Supabase Auth ---
export const SUPABASE_URL = extra.supabase?.url;
export const SUPABASE_ANON_KEY = extra.supabase?.anonKey;

export function assertConfig() {
  if (!BACKEND_URL) {
    console.warn("Backend URL missing from Expo config.");
  }
  if (!MQTT_BROKER_URL || !MQTT_TOPIC) {
    console.warn("MQTT broker URL or topic missing from Expo config.");
  }
  // Peringatan baru untuk Supabase
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn("Supabase URL or Anon Key missing from Expo config.");
  }
}