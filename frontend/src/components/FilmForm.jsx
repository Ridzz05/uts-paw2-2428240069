import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import api from "../api/axios.js";

const AWAL = {
  kodeFilm: "",
  judul: "",
  durasiMenit: "",
  genre: "",
  produksi: { sutradara: "", tahun: "" },
  studioId: "",
};

const twoColumn = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
  gap: 2,
};

export default function FilmForm({ initialValues, onSubmit, submitLabel, error, loading = false }) {
  const [form, setForm] = useState(() => ({
    ...AWAL,
    ...(initialValues || {}),
    produksi: { ...AWAL.produksi, ...(initialValues?.produksi || {}) },
  }));
  const [studios, setStudios] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let batal = false;
    api
      .get("/studio", { params: { limit: 50 } })
      .then((res) => {
        if (!batal) setStudios(res.data.data);
      })
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, []);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateProduksi(field, value) {
    setForm((prev) => ({ ...prev, produksi: { ...prev.produksi, [field]: value } }));
  }

  function validate() {
    const next = {};
    const durasiTeks = String(form.durasiMenit).trim();
    const durasi = Number(form.durasiMenit);

    if (!form.kodeFilm.trim()) next.kodeFilm = "Kode film wajib diisi";
    if (!form.judul.trim()) next.judul = "Judul wajib diisi";
    if (durasiTeks === "") next.durasiMenit = "Durasi wajib diisi";
    else if (!Number.isFinite(durasi) || durasi < 1) next.durasiMenit = "Durasi minimal 1 menit";
    if (!form.genre.trim()) next.genre = "Genre wajib diisi";

    const sutradara = form.produksi.sutradara.trim();
    const tahun = form.produksi.tahun.trim();
    if (!sutradara) next["produksi.sutradara"] = "Sutradara wajib diisi";
    if (!tahun) next["produksi.tahun"] = "Tahun wajib diisi";
    else if (!/^\d{4}$/.test(tahun)) next["produksi.tahun"] = "Tahun harus 4 digit";

    if (!form.studioId) next.studioId = "Studio wajib dipilih";

    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      kodeFilm: form.kodeFilm.trim(),
      judul: form.judul.trim(),
      durasiMenit: Number(form.durasiMenit),
      genre: form.genre.trim(),
      produksi: {
        sutradara: form.produksi.sutradara.trim(),
        tahun: form.produksi.tahun.trim(),
      },
      studioId: form.studioId,
    });
  }

  return (
    <Paper
      component="form"
      variant="outlined"
      onSubmit={handleSubmit}
      noValidate
      sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 2 }}
    >
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}

        <Box sx={twoColumn}>
          <TextField
            label="Kode Film"
            value={form.kodeFilm}
            onChange={(e) => updateField("kodeFilm", e.target.value)}
            placeholder="mis. FLM-001"
            error={Boolean(errors.kodeFilm)}
            helperText={errors.kodeFilm}
            fullWidth
          />
          <TextField
            label="Genre"
            value={form.genre}
            onChange={(e) => updateField("genre", e.target.value)}
            placeholder="mis. drama"
            error={Boolean(errors.genre)}
            helperText={errors.genre}
            fullWidth
          />
        </Box>

        <TextField
          label="Judul"
          value={form.judul}
          onChange={(e) => updateField("judul", e.target.value)}
          placeholder="Judul film"
          error={Boolean(errors.judul)}
          helperText={errors.judul}
          fullWidth
        />

        <Box sx={twoColumn}>
          <TextField
            label="Durasi (menit)"
            type="number"
            value={form.durasiMenit}
            onChange={(e) => updateField("durasiMenit", e.target.value)}
            placeholder="mis. 120"
            error={Boolean(errors.durasiMenit)}
            helperText={errors.durasiMenit}
            fullWidth
            slotProps={{ htmlInput: { min: 1 } }}
          />
          <FormControl fullWidth error={Boolean(errors.studioId)}>
            <InputLabel id="studio-label">Studio</InputLabel>
            <Select
              labelId="studio-label"
              label="Studio"
              value={form.studioId}
              onChange={(e) => updateField("studioId", e.target.value)}
            >
              <MenuItem value="">
                <em>Pilih studio</em>
              </MenuItem>
              {studios.map((studio) => (
                <MenuItem key={studio._id} value={studio._id}>
                  {studio.kode} · {studio.nama}
                </MenuItem>
              ))}
            </Select>
            {errors.studioId && <FormHelperText>{errors.studioId}</FormHelperText>}
          </FormControl>
        </Box>

        <Box sx={twoColumn}>
          <TextField
            label="Produksi · Sutradara"
            value={form.produksi.sutradara}
            onChange={(e) => updateProduksi("sutradara", e.target.value)}
            placeholder="Nama sutradara"
            error={Boolean(errors["produksi.sutradara"])}
            helperText={errors["produksi.sutradara"]}
            fullWidth
          />
          <TextField
            label="Produksi · Tahun"
            value={form.produksi.tahun}
            onChange={(e) => updateProduksi("tahun", e.target.value)}
            placeholder="mis. 2024"
            error={Boolean(errors["produksi.tahun"])}
            helperText={errors["produksi.tahun"]}
            fullWidth
            slotProps={{ htmlInput: { maxLength: 4 } }}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            pt: 1.5,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={<SaveOutlinedIcon />}
            sx={{ minWidth: 150, width: { xs: "100%", sm: "auto" } }}
          >
            {loading ? "Menyimpan..." : submitLabel}
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
}
