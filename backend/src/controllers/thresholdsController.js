// backend/src/controllers/thresholdsController.js
import { ThresholdsModel } from "../models/thresholdsModel.js";

export const ThresholdsController = {
  // --- LIST (GET) ---
  async list(req, res) {
    try {
      const data = await ThresholdsModel.getAll();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // --- LATEST (GET) ---
  async latest(req, res) {
    try {
      const data = await ThresholdsModel.getLatest();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // --- CREATE (POST) ---
  async create(req, res) {
    console.log("\n--- [Controller] Mulai Proses Simpan ---"); // <--- LOG PENTING
    
    try {
      // 1. Cek data dari Body
      const { value, note } = req.body;
      console.log("1. Data diterima:", { value, note });

      if (value === undefined || value === null) {
        console.log("X. Error: Value kosong");
        return res.status(400).json({ message: "Nilai threshold harus diisi" });
      }

      // 2. Cek User dari Token (Middleware)
      console.log("2. User Request:", req.user ? req.user.sub : "Tidak ada user");

      // 3. Simpan ke Model
      console.log("3. Memanggil Model.create...");
      const newThreshold = await ThresholdsModel.create({ value, note });
      
      console.log("4. SUKSES: Data tersimpan di DB!", newThreshold);
      res.status(201).json(newThreshold);

    } catch (error) {
      console.error("X. GAGAL di Controller:", error);
      console.error("   Pesan Error:", error.message);
      
      res.status(500).json({ 
        message: "Gagal menyimpan data ke database", 
        error: error.message 
      });
    }
  }
};
