// backend/src/config/authMiddleware.js
import jwt from 'jsonwebtoken';

// Ambil kunci JWT Secret dari .env
const SUPABASE_JWT_SECRET = process.env.SUPABASE_JWT_SECRET; 

const protectRoute = (req, res, next) => {
  // --- LOGGING UNTUK DEBUGGING ---
  console.log("\n--- [Middleware] Request Masuk ---");
  
  // 1. Dapatkan token dari header Authorization
  const authHeader = req.headers['authorization'];
  console.log("1. Header Authorization:", authHeader); 

  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Jika tidak ada token
    console.log("2. GAGAL: Token tidak ditemukan.");
    return res.status(401).json({ 
      message: 'Akses ditolak. Token otentikasi tidak ditemukan.' 
    });
  }

  try {
    // 2. Verifikasi token menggunakan secret JWT Supabase
    const verified = jwt.verify(token, SUPABASE_JWT_SECRET);
    req.user = verified; 
    
    console.log("2. SUKSES: Token Valid untuk User ID:", verified.sub);
    console.log("--- Lanjut ke Controller ---\n");
    
    next(); // Lanjutkan ke Controller
  } catch (err) {
    // 3. Jika token tidak valid
    console.error("2. GAGAL: Verifikasi Token Error:", err.message);
    console.log("   Hint: Pastikan SUPABASE_JWT_SECRET di .env sama persis dengan di Supabase Dashboard.");
    
    res.status(403).json({ 
      message: 'Token tidak valid atau kedaluwarsa.',
      error: err.message 
    });
  }
};

export default protectRoute;