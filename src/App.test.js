import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

const MOVIE = { id: 1, title: "Le Phare", release_date: "2020-02-03", vote_average: 7.46, vote_count: 12, poster_path: null, overview: "Une île." };
const SHOW = { id: 2, name: "La Série", first_air_date: "2021-01-01", vote_average: 0, vote_count: 0, poster_path: null };
const page = (results, extra) => ({ page: 1, total_pages: 1, results, ...extra });

// Réponses de l'API selon le chemin demandé
function mockApi(routes) {
  window.scrollTo = jest.fn();
  jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  global.fetch = jest.fn(async (url) => {
    const body = routes[new URL(url).pathname.replace("/3", "")];
    return { ok: Boolean(body), status: body ? 200 : 404, json: async () => body };
  });
}

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

test("la page Films affiche titre, année et note", async () => {
  mockApi({ "/trending/movie/week": page([MOVIE]) });
  open("/movie");
  const card = await screen.findByRole("link", { name: /le phare/i });
  expect(card).toHaveAttribute("href", "/movie/1");
  expect(card).toHaveTextContent("2020");
  expect(card).toHaveTextContent("7,5");
});

test("la page Séries n'affiche pas de note sans vote", async () => {
  mockApi({ "/trending/tv/week": page([SHOW]) });
  open("/serie");
  const card = await screen.findByRole("link", { name: /la série/i });
  expect(card).toHaveAttribute("href", "/serie/2");
  expect(card).not.toHaveTextContent("Note");
});

test("la recherche interroge l'API puis propose l'autre catalogue si rien ne correspond", async () => {
  mockApi({ "/trending/movie/week": page([MOVIE]), "/search/movie": page([]) });
  open("/movie");
  userEvent.type(screen.getByLabelText(/rechercher un film/i), "a&b");
  const link = await screen.findByRole("link", { name: /chercher dans les séries/i });
  expect(link).toHaveAttribute("href", "/serie?q=a%26b");
  const searches = global.fetch.mock.calls.filter(([url]) => url.includes("/search/movie"));
  expect(searches).toHaveLength(1);
  expect(new URL(searches[0][0]).searchParams.get("query")).toBe("a&b");
});

test("la fiche affiche la durée et la bande-annonce française", async () => {
  const video = (key, iso_639_1) => ({ key, iso_639_1, site: "YouTube", type: "Trailer" });
  mockApi({
    "/movie/1": {
      ...MOVIE,
      runtime: 125,
      genres: [{ id: 1, name: "Drame" }],
      credits: { cast: [], crew: [{ job: "Director", name: "Ana Roy" }] },
      videos: { results: [video("en1", "en"), video("fr1", "fr")] },
      recommendations: page([]),
    },
  });
  open("/movie/1");
  expect(await screen.findByRole("heading", { name: "Le Phare" })).toBeInTheDocument();
  expect(screen.getByText("2020 · 2 h 05 · Drame")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /bande-annonce/i })).toHaveAttribute("href", "https://www.youtube.com/watch?v=fr1");
});

test("un titre inconnu mène à la page introuvable", async () => {
  mockApi({});
  open("/movie/999");
  expect(await screen.findByRole("heading", { name: /n'existe pas/i })).toBeInTheDocument();
});

test("une panne réseau permet de réessayer", async () => {
  mockApi({ "/trending/movie/week": page([MOVIE]) });
  const working = global.fetch;
  global.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  open("/movie");
  const retry = await screen.findByRole("button", { name: /réessayer/i });
  global.fetch = working;
  userEvent.click(retry);
  expect(await screen.findByRole("link", { name: /le phare/i })).toBeInTheDocument();
});
