// app/src/services/supabaseClient.js
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config'; 
import AsyncStorage from '@react-native-async-storage/async-storage'; // <-- IMPORT BARU

// Inisialisasi klien Supabase menggunakan kunci anonim
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // --- PERBAIKAN: Gunakan AsyncStorage untuk menyimpan sesi ---
    storage: AsyncStorage, 
    // --------------------------------------------------------
    autoRefreshToken: true,
    persistSession: true, // Pastikan sesi dipertahankan
    detectSessionInUrl: false,
  },
});

export default supabase;