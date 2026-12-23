# Dodo Todos

So simple a dodo can do it. A MEAN app: MongoDB, Express, Angular and Node.

## You need
- Node.js 22.22.3 or newer (Angular 22)
- MongoDB on `localhost:27017`: either `docker compose up -d`, or a local install

## Run it while developing
```sh
npm run setup          # installs everything, once
docker compose up -d   # skip if MongoDB is already running
npm run dev
```
Open http://localhost:4200. The API runs on port 3000. If your old app is still
running on port 3000, stop it first.

## Run it as one server
```sh
npm run build
npm start
```
Open http://localhost:3000.

## Settings (environment variables)
| Name | Default |
| --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/dodo-todos` |
| `PORT` | `3000` (if you change it, update `client/proxy.conf.json` too) |
| `HOST` | `127.0.0.1` |

## Tests
`npm test` runs the API tests against a throwaway `dodo-todos-test` database.

## Where things are
- `server/src/models/todo.js`: data model (a todo holds steps, a step holds comments)
- `server/src/routes/todos.js`: REST API
- `client/src/app/todo.store.ts`: state and API calls
- `client/src/app/app.html`, `todo-list.ts`, `step-item.ts`: screens
- `client/src/styles.css`: the neumorphism styling

## Before putting it online
There is no sign-in. Everyone who can reach the server sees and edits the same
list, so add authentication before setting `HOST` to anything public.

The dodo logo is the 🦤 emoji, so it looks different on each operating system.
