import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const info = location.state?.registered ? "Registrasi berhasil, silakan login." : "";

  function validate() {
    const next = {};
    const email = form.email.trim();
    if (!email) next.email = "Email wajib diisi";
    else if (!EMAIL_RE.test(email)) next.email = "Format email tidak valid";
    if (!form.password) next.password = "Password wajib diisi";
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
      const res = await api.post("/auth/login", { email: form.email.trim(), password: form.password });
      const { token, user } = res.data.data;
      login(token, user);
      const tujuan = location.state?.from?.pathname || "/";
      navigate(tujuan, { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || "Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box component="section" sx={{ maxWidth: 440, mx: "auto", mt: { xs: 1, md: 3 } }}>
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 }, borderRadius: 2 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography
            component="h1"
            variant="h5"
            fontWeight={700}
            sx={{ letterSpacing: "-0.02em" }}
          >
            Masuk
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Login untuk membuat, mengubah, dan menghapus data film.
          </Typography>
        </Box>

        <Stack spacing={2}>
          {info && <Alert severity="success">{info}</Alert>}
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Stack component="form" onSubmit={handleSubmit} noValidate spacing={2}>
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="nama@contoh.test"
              error={Boolean(errors.email)}
              helperText={errors.email}
              autoComplete="email"
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              placeholder="Password"
              error={Boolean(errors.password)}
              helperText={errors.password}
              autoComplete="current-password"
              fullWidth
            />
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
                {loading ? "Memproses..." : "Masuk"}
              </Button>
              <Button component={Link} to="/register" size="small">
                Belum punya akun? Daftar
              </Button>
            </Box>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
