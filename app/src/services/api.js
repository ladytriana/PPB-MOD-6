// app/src/services/api.js

import { BACKEND_URL } from "./config.js";
import supabase from './supabaseClient.js'; 

async function request(path, options = {}, token = null) {
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL is not set in app.json");
  }

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BACKEND_URL}${path}`, {
    headers: headers,
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
        const errorBody = await response.json();
        message = errorBody.message || JSON.stringify(errorBody);
    } catch (e) {
        const textMessage = await response.text();
        message = textMessage || message;
    }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

export const Api = {
  // --- PERBAIKAN PAGINATION ---
  // Menerima parameter page dan limit
  getSensorReadings(page = 1, limit = 10) {
    return request(`/api/readings?page=${page}&limit=${limit}`);
  },
  // ----------------------------
  
  getThresholds() {
    return request("/api/thresholds"); 
  },
  
  async createThreshold(payload) {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session || !session.access_token) {
      throw new Error("Pengguna belum login. Operasi ini memerlukan otentikasi.");
    }
    
    return request("/api/thresholds", {
      method: "POST",
      body: JSON.stringify(payload),
    }, session.access_token);
  },
};