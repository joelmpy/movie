import { Link } from "react-router-dom";
import Card, { CardSkeletons } from "./Card";
import LoadError from "./LoadError";

// Rangée d'affiches qui défile horizontalement
function Row({ title, items, error, retry, more }) {
  return (
    <section className="row">
      <div className="wrap row-head">
        <h2>{title}</h2>
        {more && <Link to={more.to}>{more.label}</Link>}
      </div>
      {error ? (
        <div className="wrap">
          <LoadError onRetry={retry} />
        </div>
      ) : (
        <ul className="row-list">
          {items ? (
            items.map((item) => (
              <li key={item.id}>
                <Card item={item} />
              </li>
            ))
          ) : (
            <CardSkeletons count={8} />
          )}
        </ul>
      )}
    </section>
  );
}

export default Row;
