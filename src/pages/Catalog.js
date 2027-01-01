import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { TYPES, getTmdb, normalize } from "../api/tmdb";
import Card, { CardSkeletons } from "../component/Card";
import LoadError from "../component/LoadError";
import SearchForm from "../component/SearchForm";
import usePageTitle from "../component/usePageTitle";

const EMPTY = { items: [], page: 0, totalPages: 1, loading: true, error: false };

// Page Films ou Séries : les plus populaires, ou les résultats de la recherche
function Catalog({ type }) {
  const { title, one } = TYPES[type];
  const otherType = type === "movie" ? "tv" : "movie";
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();

  const [text, setText] = useState(query);
  const [request, setRequest] = useState({ query, page: 1, attempt: 0 });
  const [list, setList] = useState(EMPTY);
  usePageTitle(query ? `${query} : ${title.toLowerCase()}` : title);

  // L'adresse suit la saisie, avec un petit délai pour ne pas chercher à chaque lettre
  useEffect(() => {
    if (text.trim() === query) return undefined;
    const timer = setTimeout(() => {
      setSearchParams(text.trim() ? { q: text.trim() } : {}, { replace: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [text, query, setSearchParams]);

  // Nouvelle recherche : on repart de la première page
  useEffect(() => {
    setText((current) => (current.trim() === query ? current : query));
    setRequest((current) => (current.query === query ? current : { query, page: 1, attempt: 0 }));
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    const path = request.query ? `/search/${type}` : `/trending/${type}/week`;
    const params = { page: request.page };
    if (request.query) params.query = request.query;

    setList((current) =>
      request.page === 1 ? EMPTY : { ...current, loading: true, error: false }
    );
    getTmdb(path, params, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setList((current) => {
          // TMDB peut renvoyer deux fois le même titre d'une page à l'autre
          const known = new Set(current.items.map(({ id }) => id));
          const added = data.results.filter(({ id }) => !known.has(id));
          return {
            items: [...current.items, ...added.map((item) => normalize(item, type))],
            page: data.page,
            totalPages: Math.min(data.total_pages, 500),
            loading: false,
            error: false,
          };
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setList((current) => ({ ...current, loading: false, error: true }));
        }
      });
    return () => controller.abort();
  }, [type, request]);

  const { items, page, totalPages, loading, error } = list;
  const empty = !loading && !error && items.length === 0;

  return (
    <div className="wrap catalog">
      <h1>{title}</h1>
      <SearchForm value={text} onChange={setText} label={`Rechercher ${type === "tv" ? "une série" : "un film"}`} placeholder={`Titre ${type === "tv" ? "d'une série" : "d'un film"}`} />
      <h2 aria-live="polite">{query ? `Résultats pour « ${query} »` : "Les plus populaires cette semaine"}</h2>

      {empty && (
        <div className="message">
          <p>
            Aucun{type === "tv" ? "e" : ""} {one} ne correspond. Vérifiez l'orthographe ou essayez un
            autre titre.
          </p>
          {query && (
            <Link className="button" to={`${TYPES[otherType].path}?q=${encodeURIComponent(query)}`}>
              Chercher dans les {TYPES[otherType].title.toLowerCase()}
            </Link>
          )}
        </div>
      )}

      <ul className="grid">
        {items.map((item) => (
          <li key={item.id}>
            <Card item={item} />
          </li>
        ))}
        {loading && <CardSkeletons count={12} />}
      </ul>

      {error && <LoadError onRetry={() => setRequest((current) => ({ ...current, attempt: current.attempt + 1 }))} />}
      {!loading && !error && page < totalPages && (
        <button type="button" className="button more" onClick={() => setRequest((current) => ({ ...current, page: page + 1 }))}>
          Afficher plus
        </button>
      )}
    </div>
  );
}

export default Catalog;
