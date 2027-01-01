import { Link, NavLink } from "react-router-dom";

function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <Link className="logo" to="/">
          Movie
        </Link>
        <nav aria-label="Navigation principale">
          <NavLink to="/" end>
            Accueil
          </NavLink>
          <NavLink to="/movie">Films</NavLink>
          <NavLink to="/serie">Séries</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;
