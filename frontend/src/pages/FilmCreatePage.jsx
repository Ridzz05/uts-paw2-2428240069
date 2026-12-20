import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Box, Button, Stack, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import api from "../api/axios.js";
import FilmForm from "../components/FilmForm.jsx";

export default function FilmCreatePage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(payload) {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/film", payload);
      navigate(`/film/${res.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Tidak dapat terhubung ke server");
      setLoading(false);
    }
  }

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
          Tambah Film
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
      <FilmForm onSubmit={handleSubmit} submitLabel="Simpan Film" error={error} loading={loading} />
    </Box>
  );
}
