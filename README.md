# Movie

Films et séries du moment : recherche, notes, résumés, distribution et bandes-annonces. Les données viennent de l'API [TMDB](https://www.themoviedb.org/).

## Lancer le projet

```bash
npm install
npm start
```

`npm test` lance les tests, `npm run build` prépare la version de production.

## Clé TMDB

Pour utiliser votre propre clé, créez un fichier `.env.local` contenant `REACT_APP_TMDB_KEY=votre_cle`. Comme le site fonctionne entièrement dans le navigateur, cette clé reste visible par les visiteurs.
