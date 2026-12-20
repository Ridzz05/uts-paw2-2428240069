import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import AddCircleOutlinedIcon from "@mui/icons-material/AddCircleOutlined";
import { useAuth } from "../context/AuthContext.jsx";
import { fontMono } from "../theme.js";

const DRAWER_WIDTH = 240;
const SHELL_BG = "#111419";

function judulHalaman(pathname) {
  if (pathname === "/film/new") return "Film Baru";
  if (pathname === "/login") return "Masuk";
  if (pathname === "/register") return "Daftar";
  if (/^\/film\/[^/]+\/edit$/.test(pathname)) return "Edit Film";
  if (/^\/film\/[^/]+$/.test(pathname)) return "Detail Film";
  return "Beranda";
}

const navButtonSx = {
  mx: 1,
  my: 0.25,
  px: 1.25,
  py: 0.75,
  minHeight: 44,
  borderRadius: 1.5,
  color: "text.secondary",
  gap: 1.25,
  "&:hover": { bgcolor: "rgba(242, 239, 233, 0.06)", color: "text.primary" },
  "&.active": {
    bgcolor: "#23262A",
    color: "primary.main",
    "& .MuiListItemIcon-root": { color: "primary.main" },
  },
  "& .MuiListItemIcon-root": { minWidth: 0, color: "inherit" },
  "& .MuiListItemText-primary": { fontSize: 13, fontWeight: 600 },
};

function SidebarContent({ onClose }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          height: 64,
          px: 2,
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box
          component={Link}
          to="/"
          onClick={onClose}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            textDecoration: "none",
            color: "text.primary",
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 30,
              height: 30,
              borderRadius: 1.25,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
              fontSize: 15,
              flexShrink: 0,
            }}
          >
            C
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: "0.04em",
                lineHeight: 1.2,
              }}
            >
              CINOVERSE
            </Typography>
            <Typography
              sx={{ fontSize: 11, color: "text.secondary", lineHeight: 1.3 }}
            >
              Film Library
            </Typography>
          </Box>
        </Box>
        {onClose && (
          <IconButton
            type="button"
            size="small"
            aria-label="Tutup navigasi"
            onClick={onClose}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      <Box sx={{ flex: 1, py: 1.5, overflowY: "auto" }}>
        <Typography
          sx={{
            px: 2,
            pb: 1,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "text.secondary",
          }}
        >
          Menu
        </Typography>
        <List disablePadding>
          <ListItemButton
            component={NavLink}
            to="/"
            end
            onClick={onClose}
            sx={navButtonSx}
          >
            <ListItemIcon>
              <HomeOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Beranda" />
          </ListItemButton>
          <ListItemButton
            component={NavLink}
            to="/film/new"
            onClick={onClose}
            sx={navButtonSx}
          >
            <ListItemIcon>
              <AddCircleOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Film Baru" />
          </ListItemButton>
        </List>
      </Box>

      <Divider />
      <Box sx={{ px: 2, py: 1.75 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
          M. Rizki Algipari
        </Typography>
        <Typography
          sx={{
            fontSize: 11,
            color: "text.secondary",
            fontFamily: fontMono,
          }}
        >
          NPM 2428240069
        </Typography>
      </Box>
    </Box>
  );
}

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const inisial = (user?.nama?.trim()?.charAt(0) || "U").toUpperCase();

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        slotProps={{ paper: { id: "app-sidebar" } }}
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            bgcolor: SHELL_BG,
            borderRight: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        <SidebarContent />
      </Drawer>

      <Drawer
        variant="temporary"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        ModalProps={{ keepMounted: true }}
        slotProps={{ paper: { id: "app-sidebar-mobile" } }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: 280,
            boxSizing: "border-box",
            bgcolor: SHELL_BG,
            borderRight: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        <SidebarContent onClose={() => setMenuOpen(false)} />
      </Drawer>

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: SHELL_BG,
            color: "text.primary",
            borderBottom: "1px solid",
            borderColor: "divider",
            boxShadow: "none",
          }}
        >
          <Toolbar
            sx={{
              minHeight: "64px !important",
              px: { xs: 1.25, md: 0 },
            }}
          >
            <Box
              sx={{
                width: "100%",
                maxWidth: 1200,
                mx: "auto",
                px: { md: 4 },
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1 },
              }}
            >
              <Button
                type="button"
                color="inherit"
                aria-label="Buka navigasi"
                aria-controls="app-sidebar-mobile"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
                startIcon={<MenuIcon />}
                sx={{
                  display: { xs: "inline-flex", md: "none" },
                  ml: -0.5,
                  px: { xs: 0.75, md: 1 },
                  minWidth: 0,
                  color: "text.primary",
                  "& .MuiButton-startIcon": { mr: 0.5 },
                  "&:hover": { bgcolor: "rgba(242, 239, 233, 0.06)" },
                }}
              >
                Menu
              </Button>

              <Typography
                component="div"
                sx={{
                  fontSize: 15,
                  fontWeight: 700,
                  flexGrow: 1,
                  minWidth: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  "@media (max-width: 359.95px)": { display: "none" },
                }}
              >
                {judulHalaman(location.pathname)}
              </Typography>

              <Stack
                direction="row"
                spacing={{ xs: 0.75, sm: 1, md: 2 }}
                sx={{ flexShrink: 0, ml: "auto", alignItems: "center" }}
              >
                <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      lineHeight: 1.25,
                      whiteSpace: "nowrap",
                    }}
                  >
                    M. Rizki Algipari
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 10.5,
                      color: "text.secondary",
                      fontFamily: fontMono,
                      lineHeight: 1.35,
                      whiteSpace: "nowrap",
                    }}
                  >
                    NPM 2428240069
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "right", display: { xs: "block", sm: "none" } }}>
                  <Typography
                    sx={{
                      fontSize: 10,
                      color: "text.secondary",
                      fontFamily: fontMono,
                      whiteSpace: "nowrap",
                    }}
                  >
                    NPM 2428240069
                  </Typography>
                </Box>

                {isAuthenticated ? (
                  <>
                    <Box
                      title={`${user?.nama} (${user?.role})`}
                      sx={{ display: "flex", alignItems: "center", gap: 1 }}
                    >
                      <Avatar
                        sx={{
                          width: 30,
                          height: 30,
                          fontSize: 12,
                          fontWeight: 700,
                          bgcolor: "#23262A",
                          color: "text.primary",
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        {inisial}
                      </Avatar>
                      <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left" }}>
                        <Typography
                          sx={{
                            fontSize: 12,
                            fontWeight: 600,
                            lineHeight: 1.2,
                            maxWidth: 160,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {user?.nama}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 10.5,
                            color: "text.secondary",
                            fontFamily: fontMono,
                            lineHeight: 1.3,
                          }}
                        >
                          ({user?.role})
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={handleLogout}
                      sx={{
                        color: "text.primary",
                        px: { xs: 1, sm: 1.5 },
                        minWidth: 0,
                        "&:hover": {
                          borderColor: "text.primary",
                          bgcolor: "rgba(242, 239, 233, 0.06)",
                        },
                      }}
                    >
                      Keluar
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      component={Link}
                      to="/login"
                      size="small"
                      sx={{ color: "primary.main", px: { xs: 0.75, sm: 1.25 }, minWidth: 0 }}
                    >
                      Masuk
                    </Button>
                    <Button
                      component={Link}
                      to="/register"
                      size="small"
                      variant="contained"
                      sx={{ px: { xs: 0.75, sm: 1.5 }, minWidth: 0 }}
                    >
                      Daftar
                    </Button>
                  </>
                )}
              </Stack>
            </Box>
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{
            flex: 1,
            width: "100%",
            maxWidth: 1200,
            mx: "auto",
            px: { xs: 2, md: 4 },
            py: { xs: 2.5, md: 4 },
            pb: { xs: 4, md: 6 },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
