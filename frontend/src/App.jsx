import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";
import FilmDetailPage from "./pages/FilmDetailPage.jsx";
import FilmCreatePage from "./pages/FilmCreatePage.jsx";
import FilmEditPage from "./pages/FilmEditPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/film/:id" element={<FilmDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/film/new"
          element={
            <ProtectedRoute>
              <FilmCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/film/:id/edit"
          element={
            <ProtectedRoute>
              <FilmEditPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
