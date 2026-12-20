// Controller auth: registrasi user dan login JWT.
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models/userModel");

// POST /auth/register — role selalu "user"; field role dari body diabaikan.
async function register(req, res) {
  const { nama, email, password } = req.body ?? {};
  const alamat = {
    kota: req.body?.alamat?.kota,
    jalan: req.body?.alamat?.jalan,
  };

  const user = await User.create({ nama, email, password, alamat });

  res.status(201).json({
    status: "success",
    message: "Registrasi berhasil",
    data: user,
  });
}

// POST /auth/login — tukar email/password dengan token JWT.
async function login(req, res) {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({
      status: "error",
      message: "Email dan password wajib diisi",
      data: null,
    });
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");

  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).json({
      status: "error",
      message: "Email atau password salah",
      data: null,
    });
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });

  res.status(200).json({
    status: "success",
    message: "Login berhasil",
    data: { token, user: user.toJSON() },
  });
}

module.exports = { register, login };
