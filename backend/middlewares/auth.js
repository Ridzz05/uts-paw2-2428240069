// Middleware autentikasi JWT dan otorisasi role admin.
const jwt = require("jsonwebtoken");
const { User } = require("../models/userModel");
const { isLocalMode } = require("../config/db");
const localStore = require("../data/localStore");

const FALLBACK_JWT_SECRET = "uts-paw2-2428240069-cinoverse-default-jwt-secret-key";

function getJwtSecret() {
  return process.env.JWT_SECRET || FALLBACK_JWT_SECRET;
}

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
    payload = jwt.verify(token, getJwtSecret());
  } catch {
    return tolak(res, 401, "Token tidak valid atau sudah kedaluwarsa");
  }

  if (isLocalMode()) {
    const user = localStore.findUserById(payload.id) || {
      _id: payload.id,
      nama: payload.nama || "Pengguna",
      email: payload.email || "",
      role: payload.role || "user",
    };
    req.user = user;
    return next();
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

module.exports = { authRequired, adminOnly, getJwtSecret };
