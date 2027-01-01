import { useCallback, useEffect, useState } from "react";

// Une clé TMDB utilisée dans le navigateur est toujours visible par les visiteurs.
// Elle peut être remplacée par la variable d'environnement REACT_APP_TMDB_KEY.
const API_KEY = process.env.REACT_APP_TMDB_KEY || "d3ca35757329b1e58d8f3e823b92f650";
const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p";

// Les deux catalogues du site, avec leur nom dans l'API et leur adresse dans le site
export const TYPES = {
  movie: { path: "/movie", title: "Films", one: "film" },
  tv: { path: "/serie", title: "Séries", one: "série" },
};

export const imageUrl = (path, size) => (path ? `${IMAGE_URL}/${size}${path}` : null);

// Films et séries n'ont pas les mêmes noms de champs : on les ramène à un seul format
export function normalize(item, type) {
  const date = item.release_date || item.first_air_date || "";
  return {
    id: item.id,
    type,
    link: `${TYPES[type].path}/${item.id}`,
    title: item.title || item.name || "Sans titre",
    year: date.slice(0, 4),
    poster: item.poster_path,
    backdrop: item.backdrop_path,
    overview: item.overview,
    rating: item.vote_count > 0 ? item.vote_average.toFixed(1).replace(".", ",") : null,
  };
}

export async function getTmdb(path, params = {}, signal) {
  const query = new URLSearchParams({ api_key: API_KEY, language: "fr-FR", ...params });
  const response = await fetch(`${API_URL}${path}?${query}`, { signal });
  if (!response.ok) {
    const error = new Error(`TMDB ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// Charge une adresse de l'API et la recharge quand elle change
export function useTmdb(path, params) {
  const [state, setState] = useState({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(params || {});

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: null });
    getTmdb(path, JSON.parse(key), controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, error });
      });
    return () => controller.abort();
  }, [path, key, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, loading: !state.data && !state.error, retry };
}
