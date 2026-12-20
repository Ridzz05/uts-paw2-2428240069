// Model User: akun login, role akses, dan alamat bersarang (Kuis 3 & Tugas 4).
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const alamatSchema = new mongoose.Schema(
  {
    kota: { type: String, required: [true, "Field alamat.kota wajib diisi"], trim: true },
    jalan: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: [true, "Field nama wajib diisi"],
      trim: true,
      minlength: [3, "Field nama minimal 3 karakter"],
    },
    email: {
      type: String,
      required: [true, "Field email wajib diisi"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Format email tidak valid"],
    },
    password: {
      type: String,
      required: [true, "Field password wajib diisi"],
      minlength: [6, "Field password minimal 6 karakter"],
      select: false,
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    alamat: { type: alamatSchema, required: true },
  },
  {
    versionKey: false,
    toJSON: {
      transform: (_, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model("User", userSchema, "user");

module.exports = { User };
