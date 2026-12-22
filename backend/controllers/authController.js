// Controller auth: registrasi user dan login JWT.
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models/userModel");
const { isLocalMode } = require("../config/db");
const localStore = require("../data/localStore");
const { getJwtSecret } = require("../middlewares/auth");

// POST /auth/register — role selalu "user"; field role dari body diabaikan.
async function register(req, res) {
  const { nama, email, password } = req.body ?? {};
  const alamat = {
    kota: req.body?.alamat?.kota,
    jalan: req.body?.alamat?.jalan,
  };

  const user = isLocalMode()
    ? await localStore.createUser({ nama, email, password, alamat })
    : await User.create({ nama, email, password, alamat });

  res.status(201).json({
    status: "success",
    message: "Registrasi berhasil",
    data: user,
  });
}

// POST /auth/login — tukar email/password dengan token JWT.
async function login(req, res) {
  const { email, password } = req.body ?? {};
  const emailBersih = String(email || "").trim().toLowerCase();

  if (!emailBersih || !password) {
    return res.status(400).json({
      status: "error",
      message: "Email dan password wajib diisi",
      data: null,
    });
  }

  const user = isLocalMode()
    ? localStore.findUserByEmail(emailBersih)
    : await User.findOne({ email: emailBersih }).select("+password");

  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).json({
      status: "error",
      message: "Email atau password salah",
      data: null,
    });
  }

  const userData = isLocalMode() ? localStore.userPublik(user) : user.toJSON();
  const token = jwt.sign(
    { id: String(user._id), nama: user.nama, email: user.email, role: user.role },
    getJwtSecret(),
    { expiresIn: "1d" }
  );

  res.status(200).json({
    status: "success",
    message: "Login berhasil",
    data: { token, user: userData },
  });
}

module.exports = { register, login };
