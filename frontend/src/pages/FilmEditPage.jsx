import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import api from "../api/axios.js";
import FilmForm from "../components/FilmForm.jsx";

export default function FilmEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [film, setFilm] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setLoadError("");
    setFilm(null);

    api
      .get(`/film/${id}`)
      .then((res) => {
        if (!batal) setFilm(res.data.data);
      })
      .catch((err) => {
        if (batal) return;
        setLoadError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [id]);

  async function handleSubmit(payload) {
    setSubmitError("");
    setSubmitting(true);
    try {
      await api.put(`/film/${id}`, payload);
      navigate(`/film/${id}`);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      setSubmitting(false);
    }
  }

  const initialValues = film
    ? {
        kodeFilm: film.kodeFilm,
        judul: film.judul,
        durasiMenit: film.durasiMenit,
        genre: film.genre,
        produksi: film.produksi ?? { sutradara: "", tahun: "" },
        studioId:
          typeof film.studioId === "object" && film.studioId ? film.studioId._id : film.studioId,
      }
    : undefined;

  return (
    <Box component="section" sx={{ maxWidth: 780, mx: "auto" }}>
      <Stack
        direction="row"
        spacing={1.5}
        sx={{
          mb: { xs: 2.5, md: 3.5 },
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography
          component="h1"
          variant="h5"
          fontWeight={700}
          sx={{
            fontSize: { xs: 26, md: 32 },
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
          }}
        >
          Edit Film
        </Typography>
        <Button
          component={Link}
          to={`/film/${id}`}
          size="small"
          startIcon={<ArrowBackIcon />}
          sx={{ flexShrink: 0 }}
        >
          Kembali
        </Button>
      </Stack>

      {loading && (
        <Paper
          variant="outlined"
          role="status"
          sx={{
            p: 4,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 1.5,
            color: "text.secondary",
          }}
        >
          <CircularProgress size={20} />
          <Typography variant="body2">Memuat data...</Typography>
        </Paper>
      )}

      {loadError && <Alert severity="error">{loadError}</Alert>}

      {film && (
        <FilmForm
          key={id}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          submitLabel="Perbarui Film"
          error={submitError}
          loading={submitting}
        />
      )}
    </Box>
  );
}
