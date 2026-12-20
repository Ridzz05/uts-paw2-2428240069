import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import api from "../api/axios.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AWAL = {
  nama: "",
  email: "",
  password: "",
  confirmPassword: "",
  alamat: { kota: "", jalan: "" },
};
const twoColumn = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
  gap: 2,
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(AWAL);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateAlamat(field, value) {
    setForm((prev) => ({ ...prev, alamat: { ...prev.alamat, [field]: value } }));
  }

  function validate() {
    const next = {};
    const nama = form.nama.trim();
    const email = form.email.trim();

    if (!nama) next.nama = "Nama wajib diisi";
    else if (nama.length < 3) next.nama = "Nama minimal 3 karakter";

    if (!email) next.email = "Email wajib diisi";
    else if (!EMAIL_RE.test(email)) next.email = "Format email tidak valid";

    if (!form.password) next.password = "Password wajib diisi";
    else if (form.password.length < 6) next.password = "Password minimal 6 karakter";

    if (!form.confirmPassword) next.confirmPassword = "Konfirmasi password wajib diisi";
    else if (form.confirmPassword !== form.password) next.confirmPassword = "Konfirmasi password tidak cocok";

    if (!form.alamat.kota.trim()) next["alamat.kota"] = "Kota wajib diisi";

    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      await api.post("/auth/register", {
        nama: form.nama.trim(),
        email: form.email.trim(),
        password: form.password,
        alamat: { kota: form.alamat.kota.trim(), jalan: form.alamat.jalan.trim() },
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setServerError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      setLoading(false);
    }
  }

  return (
    <Box component="section" sx={{ maxWidth: 560, mx: "auto", mt: { xs: 1, md: 3 } }}>
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 }, borderRadius: 2 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography
            component="h1"
            variant="h5"
            fontWeight={700}
            sx={{ letterSpacing: "-0.02em" }}
          >
            Daftar
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Buat akun baru untuk mengakses halaman film.
          </Typography>
        </Box>

        <Stack spacing={2}>
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Stack component="form" onSubmit={handleSubmit} noValidate spacing={2}>
            <TextField
              label="Nama"
              type="text"
              value={form.nama}
              onChange={(e) => updateField("nama", e.target.value)}
              placeholder="Nama lengkap"
              error={Boolean(errors.nama)}
              helperText={errors.nama}
              autoComplete="name"
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="nama@contoh.test"
              error={Boolean(errors.email)}
              helperText={errors.email}
              autoComplete="email"
              fullWidth
            />
            <Box sx={twoColumn}>
              <TextField
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                placeholder="Minimal 6 karakter"
                error={Boolean(errors.password)}
                helperText={errors.password}
                autoComplete="new-password"
                fullWidth
              />
              <TextField
                label="Konfirmasi Password"
                type="password"
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                placeholder="Ulangi password"
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword}
                autoComplete="new-password"
                fullWidth
              />
            </Box>
            <Box sx={twoColumn}>
              <TextField
                label="Alamat · Kota"
                type="text"
                value={form.alamat.kota}
                onChange={(e) => updateAlamat("kota", e.target.value)}
                placeholder="mis. Bandung"
                error={Boolean(errors["alamat.kota"])}
                helperText={errors["alamat.kota"]}
                fullWidth
              />
              <TextField
                label="Alamat · Jalan (opsional)"
                type="text"
                value={form.alamat.jalan}
                onChange={(e) => updateAlamat("jalan", e.target.value)}
                placeholder="mis. Jl. Merdeka No. 1"
                fullWidth
              />
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                gap: 1.5,
                pt: 0.5,
              }}
            >
              <Button type="submit" variant="contained" disabled={loading} sx={{ minWidth: 120 }}>
                {loading ? "Memproses..." : "Daftar"}
              </Button>
              <Button component={Link} to="/login" size="small">
                Sudah punya akun? Masuk
              </Button>
            </Box>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
