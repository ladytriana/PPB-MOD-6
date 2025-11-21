// backend/src/routes/thresholdsRoutes.js

import express from "express";
import { ThresholdsController } from "../controllers/thresholdsController.js";
import protectRoute from '../config/authMiddleware.js'; // Import middleware otentikasi

const router = express.Router();

// GET / : Melihat semua riwayat threshold (Bisa diakses siapa saja/tanpa login)
router.get("/", ThresholdsController.list);

// POST / : Membuat/Mengubah threshold baru
// PENTING: 'protectRoute' dipasang di sini. 
// Backend akan mengecek token DULUan sebelum menjalankan ThresholdsController.create
router.post("/", protectRoute, ThresholdsController.create); 

// GET /latest : Melihat threshold terbaru (Bisa diakses siapa saja)
router.get("/latest", ThresholdsController.latest);

export default router;
