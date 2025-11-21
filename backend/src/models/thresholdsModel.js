// backend/src/models/thresholdsModel.js
import { supabase } from '../config/supabaseClient.js';

export const ThresholdsModel = {
  // Ambil semua data
  async getAll() {
    const { data, error } = await supabase
      .from('threshold_settings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Ambil data terbaru
  async getLatest() {
    const { data, error } = await supabase
      .from('threshold_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = Data tidak ditemukan (aman)
    return data;
  },

  // Simpan data baru
  async create({ value, note }) {
    const { data, error } = await supabase
      .from('threshold_settings')
      .insert([{ value, note }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
