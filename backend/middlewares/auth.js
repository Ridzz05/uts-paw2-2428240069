// Middleware autentikasi JWT dan otorisasi role admin.
const jwt = require("jsonwebtoken");
const { User } = require("../models/userModel");

function tolak(res, status, message) {
  return res.status(status).json({ status: "error", message, data: null });
}

async function authRequired(req, res, next) {
  const [skema, token] = (req.headers.authorization || "").split(" ");

  if (skema !== "Bearer" || !token) {
    return tolak(res, 401, "Token tidak ditemukan, silakan login");
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return tolak(res, 401, "Token tidak valid atau sudah kedaluwarsa");
  }

  const user = await User.findById(payload.id);
  if (!user) {
    return tolak(res, 401, "Token tidak valid atau sudah kedaluwarsa");
  }

  req.user = user;
  next();
}

function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return tolak(res, 403, "Akses ditolak: hanya admin yang dapat menghapus data");
  }
  next();
}

module.exports = { authRequired, adminOnly };
