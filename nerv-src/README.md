# Command-center version

The portfolio rebuilt with [NERV-UI](https://github.com/mdrbx/nerv-ui) (MIT), a React
component library in a command-center style. It is served at `/nerv/`.

Projects and resume lines are read from the main `../index.html` at build time,
so both versions always show the same work.

```bash
cd nerv-src
npm ci
npm run dev     # http://localhost:5173
npm run build   # writes ../nerv (relative paths, commit the result)
```
