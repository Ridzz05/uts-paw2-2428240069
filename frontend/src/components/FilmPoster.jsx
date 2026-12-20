import { Box, Stack, Typography } from "@mui/material";
import { fontMono } from "../theme.js";

export default function FilmPoster({ film, large = false, decorative = false }) {
  return (
    <Box
      className="film-poster"
      aria-hidden={decorative || undefined}
      sx={{
        aspectRatio: "2 / 3",
        minHeight: "fit-content",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 1.5,
        p: large ? { xs: 2.5, sm: 3.5 } : { xs: 1.5, sm: 2 },
        bgcolor: "#1B2028",
        color: "text.primary",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1.5,
        transition: "border-color 160ms ease",
      }}
    >
      <Typography
        sx={{
          fontFamily: fontMono,
          fontSize: large ? 12 : 10.5,
          lineHeight: 1.4,
          letterSpacing: "0.01em",
          color: "text.secondary",
          overflowWrap: "anywhere",
        }}
      >
        {film.kodeFilm}
      </Typography>

      <Typography
        component="div"
        sx={{
          fontSize: large ? { xs: 30, sm: 36, md: 42 } : { xs: 18, sm: 20, lg: 22 },
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: "-0.025em",
          overflowWrap: "anywhere",
          textWrap: "balance",
        }}
      >
        {film.judul}
      </Typography>

      <Stack
        direction="row"
        spacing={0.75}
        sx={{ flexWrap: "wrap", rowGap: 0.25, alignItems: "center" }}
      >
        <Typography
          component="span"
          sx={{ fontSize: large ? 13 : 11, fontWeight: 600, color: "text.primary" }}
        >
          {film.genre}
        </Typography>
        <Typography
          component="span"
          aria-hidden="true"
          sx={{ fontSize: large ? 13 : 11, color: "text.secondary" }}
        >
          ·
        </Typography>
        <Typography
          component="span"
          sx={{ fontSize: large ? 13 : 11, color: "text.secondary" }}
        >
          {film.durasiMenit} menit
        </Typography>
      </Stack>
    </Box>
  );
}
