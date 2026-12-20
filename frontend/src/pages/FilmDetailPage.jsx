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
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { fontMono } from "../theme.js";
import FilmPoster from "../components/FilmPoster.jsx";

function DetailRow({ label, children, last = false }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "108px 1fr", sm: "160px 1fr" },
        borderBottom: last ? 0 : "1px solid",
        borderColor: "divider",
      }}
    >
      <Box
        component="dt"
        sx={{
          px: { xs: 1.25, sm: 2 },
          py: 1.5,
          fontSize: 12,
          fontWeight: 600,
          lineHeight: 1.4,
          color: "text.secondary",
          bgcolor: "#1B2028",
          borderRight: "1px solid",
          borderColor: "divider",
        }}
      >
        {label}
      </Box>
      <Box
        component="dd"
        sx={{
          m: 0,
          minWidth: 0,
          px: { xs: 1.5, sm: 2 },
          py: 1.5,
          fontSize: 13,
          lineHeight: 1.5,
          wordBreak: "break-word",
          overflowWrap: "anywhere",
          bgcolor: "background.paper",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

export default function FilmDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [film, setFilm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError("");
    setFilm(null);

    api
      .get(`/film/${id}`)
      .then((res) => {
        if (!batal) setFilm(res.data.data);
      })
      .catch((err) => {
        if (batal) return;
        setError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [id]);

  async function handleDelete() {
    if (!film || !window.confirm(`Hapus film "${film.judul}"?`)) return;
    setDeleting(true);
    setError("");
    try {
      await api.delete(`/film/${id}`);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      setDeleting(false);
    }
  }

  return (
    <Box component="section">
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
          Detail Film
        </Typography>
        <Button
          component={Link}
          to="/"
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

      {error && (
        <Alert severity="error" sx={{ mb: film ? 2.5 : 0 }}>
          {error}
        </Alert>
      )}

      {film && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "320px minmax(0, 1fr)" },
            gap: { xs: 2.5, lg: 4 },
            alignItems: "start",
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: { xs: 240, sm: 300, lg: "none" },
              mx: { xs: "auto", lg: 0 },
            }}
          >
            <FilmPoster film={film} large decorative />
          </Box>

          <Stack spacing={2.5}>
            <Paper variant="outlined" sx={{ overflow: "hidden" }}>
              <Box component="dl" sx={{ m: 0 }}>
                <DetailRow label="Kode Film">
                  <Box
                    component="span"
                    sx={{ fontFamily: fontMono, fontSize: 12, color: "text.secondary" }}
                  >
                    {film.kodeFilm}
                  </Box>
                </DetailRow>
                <DetailRow label="Judul">
                  <Box component="span" sx={{ fontSize: 16, fontWeight: 700 }}>
                    {film.judul}
                  </Box>
                </DetailRow>
                <DetailRow label="Genre">{film.genre}</DetailRow>
                <DetailRow label="Durasi">{film.durasiMenit} menit</DetailRow>
                <DetailRow label="Sutradara">{film.produksi?.sutradara || "-"}</DetailRow>
                <DetailRow label="Tahun Produksi">{film.produksi?.tahun || "-"}</DetailRow>
                <DetailRow label="Studio" last>
                  {film.studioId?.kode
                    ? `${film.studioId.kode} · ${film.studioId.nama}`
                    : "-"}
                </DetailRow>
              </Box>
            </Paper>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.25}
              sx={{ alignItems: { xs: "stretch", sm: "center" } }}
            >
              {isAuthenticated && (
                <Button
                  component={Link}
                  to={`/film/${id}/edit`}
                  variant="contained"
                  startIcon={<EditOutlinedIcon />}
                  sx={{ minWidth: { sm: 120 } }}
                >
                  Edit
                </Button>
              )}
              {user?.role === "admin" && (
                <Button
                  type="button"
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteOutlinedIcon />}
                  onClick={handleDelete}
                  disabled={deleting}
                  sx={{ minWidth: { sm: 120 } }}
                >
                  {deleting ? "Menghapus..." : "Hapus"}
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>
      )}
    </Box>
  );
}
