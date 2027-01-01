import { Link, useParams } from "react-router-dom";
import { TYPES, imageUrl, normalize, useTmdb } from "../api/tmdb";
import LoadError from "../component/LoadError";
import Row from "../component/Row";
import usePageTitle from "../component/usePageTitle";
import NotFound from "./NotFound";

const PARAMS = {
  append_to_response: "credits,videos,recommendations",
  include_video_language: "fr,en",
};

function formatRuntime(minutes) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}

const plural = (count, word) => (count ? `${count} ${word}${count > 1 ? "s" : ""}` : null);

// Bande-annonce en français si elle existe, sinon en anglais
function findTrailer(videos) {
  const trailers = videos.filter(({ site, type }) => site === "YouTube" && type === "Trailer");
  return trailers.find(({ iso_639_1 }) => iso_639_1 === "fr") || trailers[0];
}

function Detail({ type }) {
  const { id } = useParams();
  const { data, error, retry } = useTmdb(`/${type}/${id}`, PARAMS);
  const item = data && normalize(data, type);
  usePageTitle(item ? item.title : TYPES[type].title);

  if (error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <div className="wrap catalog">
        <LoadError onRetry={retry} />
      </div>
    );
  }
  if (!item) return <div className="detail-loading skeleton" role="status" aria-label="Chargement" />;

  const facts = [
    item.year,
    type === "movie" ? formatRuntime(data.runtime) : plural(data.number_of_seasons, "saison"),
    data.genres.map(({ name }) => name).join(", "),
  ].filter(Boolean);
  const makers =
    type === "movie"
      ? data.credits.crew.filter(({ job }) => job === "Director").map(({ name }) => name)
      : data.created_by.map(({ name }) => name);
  const trailer = findTrailer(data.videos.results);
  const cast = data.credits.cast.slice(0, 6);
  const similar = data.recommendations.results.map((other) => normalize(other, type));

  return (
    <>
      <article className="detail">
        {item.backdrop && <img className="backdrop" src={imageUrl(item.backdrop, "w1280")} alt="" />}
        <div className="wrap detail-body">
          {item.poster && (
            <img className="detail-poster" src={imageUrl(item.poster, "w500")} width="500" height="750" alt={`Affiche de ${item.title}`} />
          )}
          <div>
            <h1>{item.title}</h1>
            <p className="facts">{facts.join(" · ")}</p>
            {item.rating && (
              <p className="score">
                <strong>{item.rating}</strong> sur 10, {data.vote_count.toLocaleString("fr-FR")} vote
                {data.vote_count > 1 ? "s" : ""}
              </p>
            )}
            <p>{item.overview || "Aucun résumé en français pour le moment."}</p>
            {makers.length > 0 && (
              <p>
                {type === "movie" ? "Réalisation" : "Création"} : {makers.join(", ")}
              </p>
            )}
            <div className="actions">
              {trailer && (
                <a className="button" href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer">
                  Voir la bande-annonce
                </a>
              )}
              <Link className="button button-outline" to={TYPES[type].path}>
                {type === "movie" ? "Tous les films" : "Toutes les séries"}
              </Link>
            </div>
          </div>
        </div>
      </article>

      {cast.length > 0 && (
        <section className="wrap">
          <h2>Distribution</h2>
          <ul className="cast">
            {cast.map(({ credit_id, name, character, profile_path }) => (
              <li key={credit_id}>
                {profile_path ? (
                  <img src={imageUrl(profile_path, "w185")} width="185" height="278" loading="lazy" alt="" />
                ) : (
                  <span className="no-photo" />
                )}
                <div>
                  <strong>{name}</strong>
                  {character && <p>{character}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {similar.length > 0 && <Row title="À voir aussi" items={similar} />}
    </>
  );
}

export default Detail;
