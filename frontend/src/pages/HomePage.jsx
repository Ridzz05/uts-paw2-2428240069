import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FilterListIcon from "@mui/icons-material/FilterList";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import FilmPoster from "../components/FilmPoster.jsx";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [films, setFilms] = useState([]);
  const [studios, setStudios] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [genreInput, setGenreInput] = useState("");
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError("");
    const params = { page, limit: 10, sort };
    if (genre.trim() !== "") params.genre = genre.trim();

    api
      .get("/film", { params })
      .then((res) => {
        if (batal) return;
        setFilms(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch((err) => {
        if (batal) return;
        setFilms([]);
        setPagination(null);
        setError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [page, genre, sort]);

  function handleFilter(e) {
    e.preventDefault();
    setPage(1);
    setGenre(genreInput);
  }

  function resetFilter() {
    setGenreInput("");
    setGenre("");
    setPage(1);
  }

  function namaStudio(id) {
    return studios.find((studio) => studio._id === id)?.nama || "-";
  }

  return (
    <Box component="section">
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "flex-end" },
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 28, md: 34 },
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.15,
            }}
          >
            Daftar Film
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 560 }}>
            Jelajahi koleksi film CINOVERSE berdasarkan judul, genre, durasi, dan studio.
          </Typography>
        </Box>
        {isAuthenticated && (
          <Button
            component={Link}
            to="/film/new"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ flexShrink: 0, alignSelf: { xs: "stretch", sm: "auto" } }}
          >
            Tambah Film
          </Button>
        )}
      </Stack>

      <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, mb: 3 }}>
        <Stack
          component="form"
          onSubmit={handleFilter}
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ alignItems: { xs: "stretch", sm: "flex-end" } }}
        >
          <TextField
            label="Genre"
            value={genreInput}
            onChange={(e) => setGenreInput(e.target.value)}
            placeholder="mis. komedi"
            sx={{ width: { xs: "100%", sm: 260 }, flexShrink: 0 }}
          />
          <Button
            type="submit"
            variant="outlined"
            startIcon={<FilterListIcon />}
            sx={{ alignSelf: { xs: "stretch", sm: "center" }, flexShrink: 0 }}
          >
            Filter
          </Button>
          <FormControl sx={{ minWidth: { xs: "100%", sm: 200 }, flexShrink: 0 }}>
            <InputLabel id="sort-label">Urutkan</InputLabel>
            <Select
              labelId="sort-label"
              label="Urutkan"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="createdAt">Terbaru</MenuItem>
              <MenuItem value="judul">Judul A-Z</MenuItem>
              <MenuItem value="durasiMenit">Durasi terpendek</MenuItem>
              <MenuItem value="-durasiMenit">Durasi terpanjang</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body2" fontWeight={600}>
            {error}
          </Typography>
          <Typography variant="body2">
            Periksa koneksi ke server lalu muat ulang halaman.
          </Typography>
        </Alert>
      )}

      {loading ? (
        <Paper
          variant="outlined"
          role="status"
          sx={{
            p: { xs: 4, sm: 6 },
            minHeight: 240,
            display: "grid",
            placeItems: "center",
            color: "text.secondary",
          }}
        >
          <Stack spacing={1.5} sx={{ alignItems: "center" }}>
            <CircularProgress size={22} />
            <Typography variant="body2">Memuat data...</Typography>
          </Stack>
        </Paper>
      ) : error ? null : films.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{ p: { xs: 4, sm: 6 }, textAlign: "center" }}
        >
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {genre ? `Tidak ada film untuk genre "${genre}".` : "Belum ada data film."}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            {genre
              ? "Coba genre lain atau tampilkan semua film."
              : "Katalog akan tampil setelah film ditambahkan."}
          </Typography>
          {genre && (
            <Button type="button" variant="outlined" onClick={resetFilter} sx={{ mt: 2 }}>
              Tampilkan semua film
            </Button>
          )}
        </Paper>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(3, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            columnGap: { xs: 1.5, sm: 2, md: 2.5 },
            rowGap: { xs: 2.5, md: 4 },
          }}
        >
          {films.map((film) => (
            <Box component="article" key={film._id} sx={{ minWidth: 0 }}>
              <Box
                component={Link}
                to={`/film/${film._id}`}
                aria-label={`Lihat detail ${film.judul}`}
                sx={{
                  display: "block",
                  textDecoration: "none",
                  color: "inherit",
                  borderRadius: 1.5,
                  "&:hover .film-poster": { borderColor: "primary.main" },
                }}
              >
                <FilmPoster film={film} />
              </Box>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: 1.25,
                  fontSize: 12.5,
                  lineHeight: 1.4,
                  overflowWrap: "anywhere",
                }}
              >
                {namaStudio(film.studioId)}
                {film.produksi?.tahun ? ` · ${film.produksi.tahun}` : ""}
              </Typography>

              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  mt: 0.25,
                  ml: -1,
                  flexWrap: "wrap",
                  rowGap: 0,
                  alignItems: "center",
                }}
              >
                <Button
                  component={Link}
                  to={`/film/${film._id}`}
                  aria-label={`Detail ${film.judul}`}
                  size="small"
                  sx={{ px: 1, minWidth: 0, fontSize: 12.5 }}
                >
                  Detail
                </Button>
                {isAuthenticated && (
                  <Button
                    component={Link}
                    to={`/film/${film._id}/edit`}
                    aria-label={`Edit ${film.judul}`}
                    size="small"
                    sx={{
                      px: 1,
                      minWidth: 0,
                      fontSize: 12.5,
                      color: "text.secondary",
                      "&:hover": {
                        color: "text.primary",
                        bgcolor: "rgba(242, 239, 233, 0.06)",
                      },
                    }}
                  >
                    Edit
                  </Button>
                )}
              </Stack>
            </Box>
          ))}
        </Box>
      )}

      {pagination && (
        <Stack
          component="nav"
          aria-label="Navigasi halaman film"
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ mt: 4, alignItems: "center", justifyContent: "space-between" }}
        >
          <Button
            type="button"
            variant="outlined"
            size="small"
            disabled={!pagination.hasPrev}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
            Halaman {pagination.page} dari {pagination.totalPages} · total {pagination.total} film
          </Typography>
          <Button
            type="button"
            variant="outlined"
            size="small"
            disabled={!pagination.hasNext}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </Stack>
      )}
    </Box>
  );
}
