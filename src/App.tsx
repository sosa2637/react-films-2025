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
import SearchPage from "./pages/SearchPage";
import PersonalLibraryPage from "./pages/PersonalLibraryPage";
import FreeMoviesPage from "./pages/FreeMoviesPage";

import Header from "./components/Header";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="page-bg">
      <Header />

      <Routes>

        {/* HOME */}
        <Route path="/" element={<HomePage />} />

        {/* FILMS */}
        <Route path="/films" element={<FilmsPage />} />
        <Route path="/films-gratuits" element={<FreeMoviesPage />} />
        <Route path="/film/:id" element={<FilmDetailPage />} />

        {/* SERIES */}
        <Route path="/series" element={<SeriesPage />} />
        <Route path="/series/:id" element={<SeriesPage />} />
        <Route path="/series/genre/:id" element={<SeriesPage />} />

        {/* DETAILS SERIES */}
        <Route path="/serie/:id" element={<SerieDetailPage />} />
        <Route path="/serie/:id/saisons" element={<SaisonsPage />} />
        <Route path="/serie/:id/saison/:saison" element={<EpisodesPage />} />
        <Route path="/serie/:id/saison/:saison/episode/:episode" element={<EpisodeDetailPage />} />

        {/* ACTEURS */}
        <Route path="/actors" element={<ActorsPage />} />
        <Route path="/actor/:id" element={<ActorDetailPage />} />

        {/* ACTUALITÉS */}
        <Route path="/actualites" element={<ActualitesPage />} />

        {/* FIXED PAGES */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* LOGIN */}
        <Route path="/login" element={<LoginPage />} />

        {/* SEARCH */}
        <Route path="/search" element={<SearchPage />} />

        {/* ESPACE PERSONNEL */}
        <Route path="/ma-bobine" element={<PersonalLibraryPage />} />

        {/* 404 → HOME */}
        <Route path="*" element={<HomePage />} />

      </Routes>

      <Footer />
    </div>
  );
}