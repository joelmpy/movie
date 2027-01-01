import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import "@fontsource-variable/archivo/wdth.css";
import Footer from "./component/Footer";
import Header from "./component/Header";
import Catalog from "./pages/Catalog";
import Detail from "./pages/Detail";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import "./style/App.css";

function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movie" element={<Catalog key="movie" type="movie" />} />
          <Route path="/movie/:id" element={<Detail type="movie" />} />
          <Route path="/serie" element={<Catalog key="tv" type="tv" />} />
          <Route path="/serie/:id" element={<Detail type="tv" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
