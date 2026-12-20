// Smoke check auth + CRUD Tugas 4; jalankan setelah `npm run seed` dan `npm start`.
const BASE = process.env.API_URL || "http://localhost:3000";

async function request(path, { method = "GET", token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

function expectStatus(label, res, status) {
  if (res.status !== status) {
    throw new Error(`${label}: status ${res.status}, diharapkan ${status}. Body: ${JSON.stringify(res.json)}`);
  }
}

try {
  // 1-2. Login akun seed.
  const userLogin = await request("/auth/login", {
    method: "POST",
    body: { email: "user@cineverse.test", password: "user12345" },
  });
  expectStatus("login user", userLogin, 200);
  if (userLogin.json?.data?.user?.role !== "user") throw new Error("login user: role bukan user");
  const userToken = userLogin.json?.data?.token;
  if (!userToken) throw new Error("login user: token kosong");

  const adminLogin = await request("/auth/login", {
    method: "POST",
    body: { email: "admin@cineverse.test", password: "admin12345" },
  });
  expectStatus("login admin", adminLogin, 200);
  if (adminLogin.json?.data?.user?.role !== "admin") throw new Error("login admin: role bukan admin");
  const adminToken = adminLogin.json?.data?.token;
  if (!adminToken) throw new Error("login admin: token kosong");

  // 3-5. Registrasi, duplikat email, password salah.
  const email = `smoke-${Date.now()}@test.test`;
  const registerBody = {
    nama: "Smoke Tester",
    email,
    password: "rahasia1",
    alamat: { kota: "Jakarta", jalan: "Jl. Uji No. 1" },
  };
  const register = await request("/auth/register", { method: "POST", body: registerBody });
  expectStatus("register", register, 201);
  if ("password" in (register.json?.data ?? {})) throw new Error("register: password bocor di respons");
  if (register.json?.data?.alamat?.kota !== "Jakarta") throw new Error("register: alamat.kota tidak tersimpan");

  const duplicate = await request("/auth/register", { method: "POST", body: registerBody });
  expectStatus("register duplikat", duplicate, 409);

  const wrongLogin = await request("/auth/login", {
    method: "POST",
    body: { email: "user@cineverse.test", password: "salah-total" },
  });
  expectStatus("login password salah", wrongLogin, 401);

  // 6-10. CRUD film + otorisasi.
  const studios = await request("/studio?limit=50");
  expectStatus("get studio", studios, 200);
  const studioId = studios.json?.data?.[0]?._id;
  if (!studioId) throw new Error("get studio: data kosong");

  const filmBody = {
    kodeFilm: `SMOKE-${Date.now()}`,
    judul: "Film Smoke",
    durasiMenit: 90,
    genre: "uji",
    produksi: { sutradara: "Tester", tahun: "2026" },
    studioId,
  };

  const withoutToken = await request("/film", { method: "POST", body: filmBody });
  expectStatus("create tanpa token", withoutToken, 401);

  const created = await request("/film", { method: "POST", token: userToken, body: filmBody });
  expectStatus("create dengan token", created, 201);
  const filmId = created.json?.data?._id;
  if (!filmId) throw new Error("create: id film kosong");

  const updated = await request(`/film/${filmId}`, {
    method: "PUT",
    token: userToken,
    body: { judul: "Film Smoke Diperbarui" },
  });
  expectStatus("update film", updated, 200);
  if (updated.json?.data?.judul !== "Film Smoke Diperbarui") throw new Error("update film: judul tidak berubah");

  const deleteByUser = await request(`/film/${filmId}`, { method: "DELETE", token: userToken });
  expectStatus("delete oleh user", deleteByUser, 403);

  const deleteByAdmin = await request(`/film/${filmId}`, { method: "DELETE", token: adminToken });
  expectStatus("delete oleh admin", deleteByAdmin, 200);

  const afterDelete = await request(`/film/${filmId}`);
  expectStatus("get film setelah delete", afterDelete, 404);

  console.log("PASS");
} catch (err) {
  console.error(`FAIL: ${err.message}`);
  process.exit(1);
}
