// Store lokal (in-memory + file JSON) untuk mode tanpa MongoDB Atlas.
// Mempertahankan kontrak API, validasi, pagination, dan kode status yang sama dengan Mongoose.
const fs = require("fs");
const os = require("os");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { escapeRegex } = require("../utils/escapeRegex");

const POLA_EMAIL = /^\S+@\S+\.\S+$/;
const ID_HEX = /^[0-9a-fA-F]{24}$/;

const STORE_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "uts-paw2-2428240069-local-db.json")
  : path.join(__dirname, "local-db.json");

function buatValidationError(pesanList) {
  const err = new Error(pesanList.join(", "));
  err.name = "ValidationError";
  err.errors = Object.fromEntries(
    pesanList.map((message, idx) => [`f${idx}`, { message }])
  );
  return err;
}

function buatDuplicateError(field) {
  const err = new Error(`Data duplikat: ${field} sudah digunakan`);
  err.code = 11000;
  err.keyValue = { [field]: true };
  return err;
}

function buatObjectId() {
  return new mongoose.Types.ObjectId().toString();
}

function buatSeedAwal() {
  const st1 = "670000000000000000000001";
  const st2 = "670000000000000000000002";
  const st3 = "670000000000000000000003";

  const studios = [
    { _id: st1, kode: "ST1", nama: "Studio 1" },
    { _id: st2, kode: "ST2", nama: "Studio 2" },
    { _id: st3, kode: "ST3", nama: "Studio 3" },
  ];

  const baseTime = Date.parse("2026-01-01T00:00:00.000Z");
  const films = [
    {
      _id: "670000000000000000000101",
      kodeFilm: "FLM-2428240069-01",
      judul: "Tawa di Ujung Senja",
      durasiMenit: 120,
      genre: "komedi",
      produksi: { sutradara: "Rahmat Hidayat", tahun: "2021" },
      studioId: st1,
      createdAt: new Date(baseTime + 1000).toISOString(),
    },
    {
      _id: "670000000000000000000102",
      kodeFilm: "FLM-2428240069-02",
      judul: "Kantin Kampus",
      durasiMenit: 95,
      genre: "komedi",
      produksi: { sutradara: "Sinta Maharani", tahun: "2023" },
      studioId: st2,
      createdAt: new Date(baseTime + 2000).toISOString(),
    },
    {
      _id: "670000000000000000000103",
      kodeFilm: "FLM-2428240069-03",
      judul: "Hujan di Bulan Juni",
      durasiMenit: 110,
      genre: "drama",
      produksi: { sutradara: "Dewi Lestari", tahun: "2019" },
      studioId: st1,
      createdAt: new Date(baseTime + 3000).toISOString(),
    },
    {
      _id: "670000000000000000000104",
      kodeFilm: "FLM-2428240069-04",
      judul: "Surat untuk Ibu",
      durasiMenit: 135,
      genre: "drama",
      produksi: { sutradara: "Bayu Prakoso", tahun: "2022" },
      studioId: st3,
      createdAt: new Date(baseTime + 4000).toISOString(),
    },
    {
      _id: "670000000000000000000105",
      kodeFilm: "FLM-2428240069-05",
      judul: "Garis Depan",
      durasiMenit: 140,
      genre: "aksi",
      produksi: { sutradara: "Andi Wirawan", tahun: "2020" },
      studioId: st2,
      createdAt: new Date(baseTime + 5000).toISOString(),
    },
    {
      _id: "670000000000000000000106",
      kodeFilm: "FLM-2428240069-06",
      judul: "Kejar Bayangan",
      durasiMenit: 105,
      genre: "aksi",
      produksi: { sutradara: "Maya Kusuma", tahun: "2024" },
      studioId: st3,
      createdAt: new Date(baseTime + 6000).toISOString(),
    },
  ];

  const users = [
    {
      _id: "670000000000000000000201",
      nama: "Admin Cineverse",
      email: "admin@cineverse.test",
      password: bcrypt.hashSync("admin12345", 10),
      role: "admin",
      alamat: { kota: "Bandung", jalan: "Jl. Merdeka No. 1" },
    },
    {
      _id: "670000000000000000000202",
      nama: "User Cineverse",
      email: "user@cineverse.test",
      password: bcrypt.hashSync("user12345", 10),
      role: "user",
      alamat: { kota: "Bandung", jalan: "Jl. Asia Afrika No. 2" },
    },
  ];

  return { studios, films, users };
}

function muatStore() {
  if (globalThis.__utsPaw2_2428240069_Store) {
    return globalThis.__utsPaw2_2428240069_Store;
  }

  let state = null;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
      if (
        Array.isArray(parsed?.studios) &&
        Array.isArray(parsed?.films) &&
        Array.isArray(parsed?.users)
      ) {
        state = parsed;
      }
    }
  } catch {
    state = null;
  }

  if (!state) {
    state = buatSeedAwal();
    simpanStore(state);
  }

  globalThis.__utsPaw2_2428240069_Store = state;
  return state;
}

function simpanStore(state) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Abaikan bila filesystem read-only; data tetap aktif di memori proses.
  }
}

function sortItems(items, sortObj = {}) {
  const entries = Object.entries(sortObj);
  if (entries.length === 0) return items;
  return [...items].sort((a, b) => {
    for (const [k, dir] of entries) {
      const va = a[k];
      const vb = b[k];
      if (va === vb) continue;
      if (typeof va === "number" && typeof vb === "number") {
        return (va - vb) * dir;
      }
      return String(va ?? "").localeCompare(String(vb ?? "")) * dir;
    }
    return 0;
  });
}

function projectItems(items, fieldsStr) {
  if (!fieldsStr) return items;
  const fields = String(fieldsStr)
    .split(/\s+/)
    .map((f) => f.trim())
    .filter(Boolean);
  return items.map((item) => {
    const out = { _id: item._id };
    for (const f of fields) {
      if (item[f] !== undefined) out[f] = item[f];
    }
    return out;
  });
}

function userPublik(user) {
  const { password: _pw, ...publik } = user;
  return {
    ...publik,
    alamat: publik.alamat ? { ...publik.alamat } : publik.alamat,
  };
}

// --- Users ---

function findUserByEmail(email) {
  const state = muatStore();
  const target = String(email || "").trim().toLowerCase();
  return state.users.find((u) => u.email === target) || null;
}

function findUserById(id) {
  const state = muatStore();
  const user = state.users.find((u) => String(u._id) === String(id));
  return user ? userPublik(user) : null;
}

async function createUser({ nama, email, password, alamat }) {
  const state = muatStore();
  const errs = [];

  const namaStr = String(nama ?? "").trim();
  const emailStr = String(email ?? "").trim().toLowerCase();
  const passwordStr = String(password ?? "");

  if (!namaStr) errs.push("Field nama wajib diisi");
  else if (namaStr.length < 3) errs.push("Field nama minimal 3 karakter");

  if (!emailStr) errs.push("Field email wajib diisi");
  else if (!POLA_EMAIL.test(emailStr)) errs.push("Format email tidak valid");

  if (!passwordStr) errs.push("Field password wajib diisi");
  else if (passwordStr.length < 6) errs.push("Field password minimal 6 karakter");

  const kotaStr = String(alamat?.kota ?? "").trim();
  const jalanStr = String(alamat?.jalan ?? "").trim();
  if (!kotaStr) errs.push("Field alamat.kota wajib diisi");

  if (errs.length > 0) throw buatValidationError(errs);
  if (state.users.some((u) => u.email === emailStr)) throw buatDuplicateError("email");

  const userBaru = {
    _id: buatObjectId(),
    nama: namaStr,
    email: emailStr,
    password: await bcrypt.hash(passwordStr, 10),
    role: "user",
    alamat: {
      kota: kotaStr,
      ...(jalanStr ? { jalan: jalanStr } : {}),
    },
  };

  state.users.push(userBaru);
  simpanStore(state);
  return userPublik(userBaru);
}

// --- Studio ---

function listStudios({ sort, skip = 0, limit = 10, fields } = {}) {
  const state = muatStore();
  const sorted = sortItems(state.studios, sort);
  const sliced = sorted.slice(skip, skip + limit).map((s) => ({ ...s }));
  return {
    data: projectItems(sliced, fields),
    total: state.studios.length,
  };
}

function studioExists(id) {
  const state = muatStore();
  return state.studios.some((s) => String(s._id) === String(id));
}

function findStudioById(id) {
  const state = muatStore();
  return state.studios.find((s) => String(s._id) === String(id)) || null;
}

function createStudio({ kode, nama }) {
  const state = muatStore();
  const errs = [];
  const kodeStr = String(kode ?? "").trim();
  const namaStr = String(nama ?? "").trim();

  if (!kodeStr) errs.push("Field kode wajib diisi");
  if (!namaStr) errs.push("Field nama wajib diisi");
  if (errs.length > 0) throw buatValidationError(errs);

  if (state.studios.some((s) => s.kode === kodeStr)) throw buatDuplicateError("kode");

  const baru = { _id: buatObjectId(), kode: kodeStr, nama: namaStr };
  state.studios.push(baru);
  simpanStore(state);
  return { ...baru };
}

// --- Film ---

function validasiFilm(payload) {
  const errs = [];
  const kodeFilm = String(payload.kodeFilm ?? "").trim();
  const judul = String(payload.judul ?? "").trim();
  const genre = String(payload.genre ?? "").trim();
  const durasi = Number(payload.durasiMenit);
  const studioId = String(payload.studioId ?? "").trim();

  if (!kodeFilm) errs.push("Field kodeFilm wajib diisi");
  if (!judul) errs.push("Field judul wajib diisi");
  if (
    payload.durasiMenit === undefined ||
    payload.durasiMenit === null ||
    String(payload.durasiMenit).trim() === ""
  ) {
    errs.push("Field durasiMenit wajib diisi");
  } else if (!Number.isFinite(durasi) || durasi < 1) {
    errs.push("Field durasiMenit minimal 1");
  }
  if (!genre) errs.push("Field genre wajib diisi");
  if (!studioId) errs.push("Field studioId wajib diisi");
  else if (!ID_HEX.test(studioId)) {
    const castErr = new Error("Format id tidak valid");
    castErr.name = "CastError";
    throw castErr;
  }

  if (errs.length > 0) throw buatValidationError(errs);
}

function listFilms({ filter = {}, sort, skip = 0, limit = 10, fields } = {}) {
  const state = muatStore();
  let items = state.films.slice();

  if (typeof filter.genre === "string" && filter.genre.trim() !== "") {
    const re = new RegExp(`^${escapeRegex(filter.genre.trim())}$`, "i");
    items = items.filter((f) => re.test(f.genre));
  }

  const total = items.length;
  const sorted = sortItems(items, sort);
  const sliced = sorted.slice(skip, skip + limit).map((f) => ({
    ...f,
    produksi: f.produksi ? { ...f.produksi } : f.produksi,
  }));

  return {
    data: projectItems(sliced, fields),
    total,
  };
}

function findFilmByIdPopulated(id) {
  const state = muatStore();
  const film = state.films.find((f) => String(f._id) === String(id));
  if (!film) return null;
  const studio = findStudioById(film.studioId);
  return {
    ...film,
    produksi: film.produksi ? { ...film.produksi } : film.produksi,
    studioId: studio ? { _id: studio._id, kode: studio.kode, nama: studio.nama } : null,
  };
}

function createFilm({ kodeFilm, judul, durasiMenit, genre, produksi, studioId }) {
  const state = muatStore();
  validasiFilm({ kodeFilm, judul, durasiMenit, genre, produksi, studioId });

  if (!studioExists(studioId)) {
    return { missingStudioId: studioId };
  }

  const kodeStr = String(kodeFilm).trim();
  if (state.films.some((f) => f.kodeFilm === kodeStr)) {
    throw buatDuplicateError("kodeFilm");
  }

  const baru = {
    _id: buatObjectId(),
    kodeFilm: kodeStr,
    judul: String(judul).trim(),
    durasiMenit: Number(durasiMenit),
    genre: String(genre).trim(),
    produksi: produksi
      ? {
          ...(produksi.sutradara !== undefined ? { sutradara: String(produksi.sutradara) } : {}),
          ...(produksi.tahun !== undefined ? { tahun: String(produksi.tahun) } : {}),
        }
      : undefined,
    studioId: String(studioId).trim(),
    createdAt: new Date().toISOString(),
  };

  state.films.push(baru);
  simpanStore(state);
  return { film: { ...baru } };
}

function updateFilm(id, body = {}) {
  const state = muatStore();
  const idx = state.films.findIndex((f) => String(f._id) === String(id));
  if (idx === -1) return { notFound: true };

  const lama = state.films[idx];
  const kandidat = {
    ...lama,
    ...(body.kodeFilm !== undefined ? { kodeFilm: body.kodeFilm } : {}),
    ...(body.judul !== undefined ? { judul: body.judul } : {}),
    ...(body.durasiMenit !== undefined ? { durasiMenit: body.durasiMenit } : {}),
    ...(body.genre !== undefined ? { genre: body.genre } : {}),
    ...(body.produksi !== undefined ? { produksi: body.produksi } : {}),
    ...(body.studioId !== undefined ? { studioId: body.studioId } : {}),
  };

  validasiFilm(kandidat);

  if (body.studioId !== undefined && !studioExists(kandidat.studioId)) {
    return { missingStudioId: kandidat.studioId };
  }

  const kodeStr = String(kandidat.kodeFilm).trim();
  if (state.films.some((f, i) => i !== idx && f.kodeFilm === kodeStr)) {
    throw buatDuplicateError("kodeFilm");
  }

  const diperbarui = {
    ...lama,
    kodeFilm: kodeStr,
    judul: String(kandidat.judul).trim(),
    durasiMenit: Number(kandidat.durasiMenit),
    genre: String(kandidat.genre).trim(),
    produksi: kandidat.produksi ? { ...kandidat.produksi } : kandidat.produksi,
    studioId: String(kandidat.studioId).trim(),
  };

  state.films[idx] = diperbarui;
  simpanStore(state);
  return { film: { ...diperbarui } };
}

function deleteFilm(id) {
  const state = muatStore();
  const idx = state.films.findIndex((f) => String(f._id) === String(id));
  if (idx === -1) return null;
  const [terhapus] = state.films.splice(idx, 1);
  simpanStore(state);
  return terhapus;
}

module.exports = {
  userPublik,
  findUserByEmail,
  findUserById,
  createUser,
  listStudios,
  studioExists,
  createStudio,
  listFilms,
  findFilmByIdPopulated,
  createFilm,
  updateFilm,
  deleteFilm,
};
