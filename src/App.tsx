import { Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";
import FilmsPage from "./pages/FilmsPage";
import FilmDetailPage from "./pages/FilmDetailPage";
import SeriesPage from "./pages/SeriesPage";
import SerieDetailPage from "./pages/SerieDetailPage";
import SaisonsPage from "./pages/SaisonsPage";
import EpisodesPage from "./pages/EpisodesPage";
import EpisodeDetailPage from "./pages/EpisodeDetailPage";
import ActorsPage from "./pages/ActorsPage";
import ActorDetailPage from "./pages/ActorDetailPage";
import ActualitesPage from "./pages/ActualitesPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import SearchPage from "./pages/SearchPage";
import PersonalLibraryPage from "./pages/PersonalLibraryPage";
import FreeMoviesPage from "./pages/FreeMoviesPage";
import CineAssistantPage from "./pages/CineAssistantPage";
import ProtectedRoute from "./components/ProtectedRoute";
import Header from "./components/Header";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="page-bg">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/films" element={<FilmsPage />} />
        <Route path="/films-gratuits" element={<FreeMoviesPage />} />
        <Route path="/assistant-cinema" element={<CineAssistantPage />} />
        <Route path="/film/:id" element={<FilmDetailPage />} />
        <Route path="/series" element={<SeriesPage />} />
        <Route path="/series/:id" element={<SeriesPage />} />
        <Route path="/series/genre/:id" element={<SeriesPage />} />
        <Route path="/serie/:id" element={<SerieDetailPage />} />
        <Route path="/serie/:id/saisons" element={<SaisonsPage />} />
        <Route path="/serie/:id/saison/:saison" element={<EpisodesPage />} />
        <Route path="/serie/:id/saison/:saison/episode/:episode" element={<EpisodeDetailPage />} />
        <Route path="/actors" element={<ActorsPage />} />
        <Route path="/actor/:id" element={<ActorDetailPage />} />
        <Route path="/actualites" element={<ActualitesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/ma-bobine" element={<PersonalLibraryPage />} />
        </Route>
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer />
    </div>
  );
}
