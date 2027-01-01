import { Link } from "react-router-dom";
import usePageTitle from "../component/usePageTitle";

function NotFound() {
  usePageTitle("Page introuvable");
  return (
    <div className="wrap catalog">
      <h1>Cette page n'existe pas</h1>
      <div className="message">
        <p>L'adresse est peut-être incomplète, ou ce titre a été retiré.</p>
        <Link className="button" to="/">
          Revenir à l'accueil
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
