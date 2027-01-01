import { Link } from "react-router-dom";
import { imageUrl } from "../api/tmdb";

function Card({ item }) {
  return (
    <Link className="card" to={item.link}>
      <div className="poster">
        {item.poster ? (
          <img
            src={imageUrl(item.poster, "w342")}
            srcSet={`${imageUrl(item.poster, "w342")} 342w, ${imageUrl(item.poster, "w500")} 500w`}
            sizes="(max-width: 600px) 45vw, 220px"
            width="342"
            height="513"
            loading="lazy"
            alt=""
          />
        ) : (
          <span>Affiche indisponible</span>
        )}
        {item.rating && (
          <span className="rating">
            <span className="visually-hidden">Note : </span>
            {item.rating}
          </span>
        )}
      </div>
      <h3>{item.title}</h3>
      {item.year && <p>{item.year}</p>}
    </Link>
  );
}

export function CardSkeletons({ count }) {
  return Array.from({ length: count }, (_, index) => (
    <li key={index} aria-hidden="true">
      <div className="poster skeleton" />
    </li>
  ));
}

export default Card;
