// Koneksi database MongoDB memakai mongoose dengan fallback local store.
const mongoose = require("mongoose");

const cache =
  globalThis.__utsPaw2_2428240069_DB ||
  (globalThis.__utsPaw2_2428240069_DB = { conn: null, promise: null, mode: null });

function isLocalMode() {
  return cache.mode === "local";
}

// Menyambung ke MongoDB sesuai MONGODB_URI pada .env, atau beralih ke local store.
async function connectDB() {
  if (process.env.USE_LOCAL_STORE === "true" || cache.mode === "local") {
    cache.mode = "local";
    return { mode: "local" };
  }

  if (mongoose.connection.readyState === 1) {
    cache.mode = "mongo";
    cache.conn = mongoose.connection;
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    cache.mode = "local";
    console.log("Mode local store aktif (tanpa MONGODB_URI)");
    return { mode: "local" };
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 3000, bufferCommands: false })
      .then(() => {
        cache.mode = "mongo";
        cache.conn = mongoose.connection;
        console.log(`MongoDB terhubung: ${mongoose.connection.name}`);
        return cache.conn;
      })
      .catch((err) => {
        cache.promise = null;
        if (process.env.REQUIRE_MONGO === "true") {
          throw err;
        }
        cache.mode = "local";
        console.warn(`MongoDB tidak tersedia (${err.message}), beralih ke local store`);
        return { mode: "local" };
      });
  }

  return cache.promise;
}

// Kegagalan koneksi setelah tersambung hanya dicatat agar proses tidak berhenti.
mongoose.connection.on("error", (err) => {
  console.error(`Kesalahan koneksi MongoDB: ${err.message}`);
});

module.exports = { connectDB, isLocalMode };
