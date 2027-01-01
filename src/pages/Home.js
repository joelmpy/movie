import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { imageUrl, normalize, useTmdb } from "../api/tmdb";
import Row from "../component/Row";
import SearchForm from "../component/SearchForm";
import usePageTitle from "../component/usePageTitle";
import poster from "../assets/cinema.webp";
import video from "../assets/cinema.mp4";

const toItems = (data, type) => data && data.results.map((item) => normalize(item, type));

function Hero() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const videoRef = useRef(null);

  // Pas de vidéo en mouvement pour les personnes qui ont réduit les animations
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) videoRef.current.pause();
  }, []);

  const search = () => {
    const text = query.trim();
    navigate(text ? `/movie?q=${encodeURIComponent(text)}` : "/movie");
  };

  return (
    <section className="hero">
      <div className="stage">
        <video ref={videoRef} src={video} poster={poster} autoPlay muted loop playsInline aria-hidden="true" tabIndex={-1} />
        <div className="screen">
          <h1>
            Ce soir, <br />
            on regarde quoi&nbsp;?
          </h1>
          <SearchForm
            value={query}
            onChange={setQuery}
            onSubmit={search}
            label="Rechercher un film"
            placeholder="Titre d'un film"
          />
        </div>
      </div>
    </section>
  );
}

function Feature({ item }) {
  return (
    <section className="feature">
      <img src={imageUrl(item.backdrop, "w1280")} width="1280" height="720" loading="lazy" alt="" />
      <div className="wrap">
        <h2>{item.title}</h2>
        {item.overview && <p>{item.overview}</p>}
        <Link className="button" to={item.link}>
          Voir la fiche
        </Link>
      </div>
    </section>
  );
}

function Home() {
  usePageTitle();
  const movies = useTmdb("/trending/movie/week");
  const series = useTmdb("/trending/tv/week");
  const top = useTmdb("/movie/top_rated");

  const movieItems = toItems(movies.data, "movie");
  const featured = movieItems && movieItems.find((item) => item.backdrop && item.overview);

  return (
    <>
      <Hero />
      <Row title="Les films de la semaine" items={movieItems} error={movies.error} retry={movies.retry} more={{ to: "/movie", label: "Tous les films" }} />
      {featured && <Feature item={featured} />}
      <Row title="Les séries de la semaine" items={toItems(series.data, "tv")} error={series.error} retry={series.retry} more={{ to: "/serie", label: "Toutes les séries" }} />
      <Row title="Les films les mieux notés" items={toItems(top.data, "movie")} error={top.error} retry={top.retry} />
    </>
  );
}

export default Home;
