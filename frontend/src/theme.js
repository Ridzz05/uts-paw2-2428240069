import { createTheme } from "@mui/material/styles";

const fontSans =
  '"Archivo Variable", "Archivo", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const fontMono =
  '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const palette = {
  mode: "dark",
  primary: {
    main: "#E86B4A",
    dark: "#F27A5C",
    light: "#F58E74",
    contrastText: "#160D0A",
  },
  secondary: { main: "#A6ADB8", contrastText: "#0E1014" },
  error: { main: "#FF8A80", dark: "#FFA39B", light: "#3A1B1D", contrastText: "#2B0D0B" },
  success: { main: "#7CDD9A", dark: "#93E6AC", light: "#123222", contrastText: "#06140C" },
  background: { default: "#0E1014", paper: "#161A21" },
  text: { primary: "#F2EFE9", secondary: "#A6ADB8" },
  divider: "#2B313C",
};

const theme = createTheme({
  palette,
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: fontSans,
    button: { textTransform: "none", fontWeight: 600, letterSpacing: "0.01em" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: palette.background.default, color: palette.text.primary },
        "*:focus-visible, *.Mui-focusVisible": {
          outline: "2px solid #F58E74 !important",
          outlineOffset: "2px !important",
        },
        ".MuiInputBase-input:focus-visible, .MuiInputBase-input.Mui-focusVisible": {
          outline: "none !important",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 8,
          fontWeight: 600,
          "@media (max-width: 899.95px)": { minHeight: 44, minWidth: 44 },
          ...(ownerState.variant === "outlined" &&
            ownerState.color !== "error" && {
              borderColor: "#6B7584",
              "&:hover": { borderColor: "#F2EFE9" },
            }),
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { "@media (max-width: 899.95px)": { minHeight: 44, minWidth: 44 } },
      },
    },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiFormControl: { defaultProps: { size: "small" } },
    MuiInputBase: {
      styleOverrides: {
        input: { "&::placeholder": { color: "#8791A0", opacity: 1 } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: "#101318",
          "@media (max-width: 899.95px)": { minHeight: 44 },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#A6ADB8" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#F58E74",
            borderWidth: 2,
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: "#FF8A80" },
        },
        notchedOutline: { borderColor: "#6B7584" },
      },
    },
    MuiTableCell: {
      styleOverrides: { root: { borderBottomColor: "#2B313C" } },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 8 } },
    },
  },
});

export default theme;
