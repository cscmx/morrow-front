# MORROW (front)

MORROW is a family calendar. You can add members (people, pets, the household) and schedule appointments. This is the front end. It is a single page app.

Repository:
Front: [github.com/cscmx/morrow-front](https://github.com/cscmx/morrow-front)
API: [github.com/cscmx/morrow-api](https://github.com/cscmx/morrow-api)

**Tested on:** iPhone (Safari) and desktop browsers. I did not test it on Android or other devices. On those, the layout may look quite different.

## What it does

- Register and log in. The token and the user are saved in `localStorage`.
- One calendar per user. If your account has none, the app creates "My calendar" the first time you log in.
- Day, Week, Month and List views.
- Create, edit and delete appointments. Before saving, the app asks the API if the time overlaps with other appointments and warns you. You can still continue.
- Create, edit and delete members, each with a color from the palette. A member that has appointments cannot be deleted.
- Filters: by member, "No members" and "Highlights only".
- Highlighted appointments show a star.
- On a phone or a small screen (below 1280px) the layout changes: drawer, Month and List views only, a "+" button to create.
- If the API answers 401, the app clears the session and sends you back to the landing page.

## Stack

- React 19, Vite and TypeScript (strict)
- Tailwind CSS and shadcn/ui
- FullCalendar
- Axios and React Router
- Vitest for the tests
- oxlint for linting

## What you need

- Node.js and npm. I developed with Node 26.4.0. Check yours with `node -v`. If the install fails, try a newer version.
- Git.
- The Morrow API running on your machine. See the next section.

## 1. Start the API first

The front does nothing without the API. The API is a separate project:

https://github.com/cscmx/morrow-api.git

Follow the setup in its README (PHP, Composer, MySQL, migrations, Passport). When it is ready, you start it with:

```bash
php artisan serve
```

Leave that terminal open. By default the API is at `http://127.0.0.1:8000`.

Quick check: open `http://localhost:8000/api/login` in the browser. You will not see a login page. Any answer from the API (even an error message) means the server is running. If the browser says it cannot connect, the API is not running.

The API seeders create these accounts:

| Email | Password |
|---|---|
| `ana@example.com` | `password123` |
| `mateo@example.com` | `password123` |

`ana@example.com` already has members and appointments, so it is the best one to try first. You can also register a new account from the app.

## 2. Run the front

Open a new terminal. Do not use the one where the API is running.

```bash
git clone https://github.com/cscmx/morrow-front.git
cd morrow-front
npm install
cp .env.example .env
npm run dev
```

What each step does:

| Command | What it does |
|---|---|
| `git clone ...` | Downloads the project |
| `cd morrow-front` | Goes into the project folder |
| `npm install` | Installs the dependencies. It can take a minute |
| `cp .env.example .env` | Creates your `.env` file with the API address |
| `npm run dev` | Starts the app in development mode |

The terminal prints a line like `Local: http://localhost:5173/`. Open that address in your browser. You should see the landing page with the MORROW logo.

Then click "Log in / Get Started", and log in with `ana@example.com` and `password123`.

### The `.env` file

It has one line:

```
VITE_API_URL=http://localhost:8000/api
```

That is the address of the API. If your API runs somewhere else, change it here.

Important: Vite reads `.env` only when it starts. If you change the file, restart it: stop the dev server (Ctrl+C) and run `npm run dev` again.

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the tests once |
| `npm run lint` | Runs oxlint |
| `npm run build` | Checks the types and builds the app into `dist/` |
| `npm run preview` | Serves the built app so you can try it. Run `npm run build` first |

The tests cover the critical logic only: authentication, date formatting, the overlap check, the member form rules, the upcoming list and the filters. There are no tests for the UI.

## If something fails

**`npm install` shows errors.**
Check `node -v`. An old Node version is the most common cause. Install a newer one and run `npm install` again. If it still fails, delete the `node_modules` folder and run `npm install` again.

**`npm run dev` says the port is in use.**
Vite takes the next free port (5174, 5175...). Read the address in the terminal and open that one.

**The page loads but login says "Network Error", or nothing happens.**
The front cannot reach the API. Check these in order:
1. Is `php artisan serve` still running in its terminal?
2. Does `VITE_API_URL` in `.env` match the address where the API runs? If you started the API on another port, for example `--port=8001`, change the URL to `http://localhost:8001/api`.
3. Did you restart `npm run dev` after editing `.env`?
4. Open the browser DevTools, tab Network, and look at the failed request. It shows the exact URL the app is calling.

**Login says the credentials are wrong.**
The seeders may not have run. In the API folder, run `php artisan migrate --seed`. Or register a new account in the app.

**Login gives a 500 error.**
This is usually Passport in the API. It needs its keys and its personal access client. In the API folder:

```bash
php artisan passport:keys
php artisan passport:client --personal --name="Morrow Calendar" --provider=users
```

The API README explains this too.

**The browser console shows a CORS error.**
The API is refusing requests from the front address. Check the CORS settings of the API (`config/cors.php`). This happens mostly when you open the front from a different address than `localhost`, for example from your phone. I didn't need to change anything, neither on localhost nor from my phone.

**I get thrown back to the landing page.**
The token expired or is not valid, and the API answered 401. That is on purpose. Log in again. If it keeps happening, clear the site data for `localhost` in your browser (this removes the saved token) and log in again.

**`npm run build` fails with TypeScript errors.**
Run `npm run build` again after `npm install`. If an error remains, it points to a file and a line. Fix that, or ask me.

**The tests fail.**
Run `npm install` first. Then `npm test`. Read the first failing test. They do not need the API, so a failing test is not a network problem.

## Test on your phone

This lets you open the app on your iPhone while the code runs on your Mac. Both must be on the same Wi-Fi.

1. Find the IP of your Mac. In the terminal:

   ```bash
   ipconfig getifaddr en0
   ```

   It prints something like `192.168.1.25`. That is your IP. In the steps below, replace `<your-mac-ip>` with it. If the command prints nothing, your Wi-Fi may be on another interface. Look at Wi-Fi in System Settings > Network and use the IP shown there.

2. Start the API so it accepts connections from the network. In the API folder:

   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

3. In the front folder, create a file called `.env.local` with this line:

   ```
   VITE_API_URL=http://<your-mac-ip>:8000/api
   ```

   For example: `VITE_API_URL=http://192.168.1.25:8000/api`.
   Vite gives `.env.local` priority over `.env`, so you do not need to touch `.env`.

4. Start the front so it is visible on the network:

   ```bash
   npm run dev -- --host
   ```

   The terminal now prints a `Network:` address, like `http://192.168.1.25:5173/`.

5. On your iPhone, connected to the same Wi-Fi, open Safari and go to that `Network:` address.

6. macOS may ask if you want to allow incoming connections for `php` or `node`. Click Allow. If you clicked Deny by mistake, go to System Settings > Network > Firewall and allow them there.

When you finish:

- Stop both servers with Ctrl+C.
- Delete `.env.local`: `rm .env.local`. If you forget, the front will keep pointing to the old IP and fail when you are on another network.

If the phone cannot open the page, check that both devices are on the same Wi-Fi (some guest networks block devices from seeing each other), and that you used the IP and not `localhost`. On the phone, `localhost` means the phone itself.

Remember: I only tested on iPhone (Safari) and desktop browsers. On Android or other devices the layout may look quite different.

## Project layout

```
src/
  components/   UI pieces (calendar, forms, dialogs, lists)
  context/      Auth, calendar and members state
  lib/          Pure logic: dates, filters, overlaps, form helpers (and their tests)
  pages/        Landing, login and the calendar page
  services/     Calls to the API
  types/        TypeScript types
docs/
  API_README.md  Documentation of the API
  PLAN.md        The commit plan I followed
  postman/       Postman collection and environment
```

## Notes

- Colors: members and events use only six pastel colors. Pastels are never used for text.
- Dark mode is not included in this version.
- Ideas for later are in the Future section of `docs/PLAN.md`.


---

I built this project with Claude Code, and used Claude (chat) to review each step.
I read and checked every prompt and every change before committing it.

Product owner **Carolina Sainz**.

Repository:
Front: [github.com/cscmx/morrow-front](https://github.com/cscmx/morrow-front)
API: [github.com/cscmx/morrow-api](https://github.com/cscmx/morrow-api)
