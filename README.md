# Abdullah Free Library (TypeScript + Vite)

Source of https://abdullah4english.github.io/free-library/

```
npm install
npm run dev      # local development
npm run build    # type-check + build into dist/
```
Copy the contents of `dist/` into the `free-library/` folder of the site repo.

Content lives in the site root, not in this app: `library.json` (goals → levels → resources),
`stories-basic.json` (stories), plus their cover/audio files.
Add a story by adding an object to `stories-basic.json`; no code change is needed.
