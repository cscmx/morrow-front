# Morrow API

REST API for a shared personal calendar. Users create calendars, add members (people, pets or the household) and schedule appointments with filters and overlap detection.

Built with **Laravel 13**, **PHP 8.4**, **MySQL**, **Laravel Passport** (token authentication), **Spatie Laravel Permission** (roles) and **Pest** (tests, written with TDD).

## Features

- Token authentication with Laravel Passport (register, login, logout).
- Two roles: `admin` and `user`. Admins manage users; every new account gets the `user` role.
- **Calendars**: each user owns their calendars.
- **Members**: people, pets or the household that appointments are for. They belong to a calendar.
- **Appointments**: belong to a calendar, can be assigned to members, and can be filtered by member and by date range.
- **Overlap detection**: ask the API whether a proposed time collides with other appointments (it only warns, it never blocks).
- **Next appointment**: the next upcoming appointment of a calendar.
- Full test suite (Pest feature tests) and a documented Postman collection.

## Requirements

- PHP 8.4 with the `pdo_mysql` and `pdo_sqlite` extensions
- Composer
- MySQL 8+

## Installation

```bash
git clone https://github.com/cscmx/morrow.git
cd morrow
composer install
cp .env.example .env
php artisan key:generate
```
Create an empty MySQL database called `morrow`. For example, from the terminal:

```bash
mysql -u root -p -e "CREATE DATABASE morrow;"
```
(Use your own MySQL user instead of `root`. If it has no password, remove `-p`.)

Then open `.env` and set `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` to match your MySQL. 
If `DB_PASSWORD` is empty you will get `Access denied for user 'root'@'localhost' (using password: NO)`. 
After that:

```bash
php artisan migrate --seed
php artisan passport:keys
php artisan passport:client --personal --name="Morrow Calendar" --provider=users
php artisan serve
```
`php artisan serve` keeps running in that terminal. Open a new terminal to run other commands, such as `php artisan test`.

| Command | What it does |
|---|---|
| `php artisan migrate --seed` | Creates the tables, the roles (`admin` and `user`) and the seed users |
| `php artisan passport:keys` | Generates the keys Passport uses to sign tokens. If it says the keys already exist, skip it |
| `php artisan passport:client --personal --name="Morrow Calendar" --provider=users` | Creates the personal access client Passport needs to issue tokens (once per database). Without the options, it asks for a name (type any) and a user provider (type `users`) |
| `php artisan serve` | Starts the API at `http://127.0.0.1:8000`. Press Ctrl+C to stop it |


**Seed accounts** (created by the seeders, for local development):

| Email | Password | Notes |
|---|---|---|
| `admin@example.com` | `password123` | Admin |
| `ana@example.com` | `password123` | User and owner of a calendar with members and appointments (local only) |
| `mateo@example.com` | `password123` | Second user for testing permissions (local only) |


## Authentication

Every endpoint except `register` and `login` requires a token. Send these headers in every request:

```
Accept: application/json
Authorization: Bearer YOUR_TOKEN
```

`Accept: application/json` is required so that errors are returned as JSON.

```bash
# Log in and get a token
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

The response contains `user` and `token`.

## Access rules

| Resource | Who can do what |
|---|---|
| Users | Admins can list and create users and manage any user. A normal user can only see, update and delete their own account |
| Calendars | Only the owner. Each user sees only their own calendars, also admins |
| Members | Anyone with access to the calendar the member belongs to |
| Appointments | Anyone with access to the calendar the appointment belongs to |

All calendar access goes through Calendar::canAccess(). Right now only the owner can access it.

## Endpoints

All paths start with `/api`. Update endpoints use `PUT`.

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Create an account and get a token |
| POST | `/login` | Public | Log in and get a token |
| POST | `/logout` | Authenticated | Revoke the token used in the request |

### Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users` | Admin | List users |
| POST | `/users` | Admin | Create a user (gets the `user` role) |
| GET | `/users/{id}` | Admin or the user | Show a user |
| PUT | `/users/{id}` | Admin or the user | Update a user |
| DELETE | `/users/{id}` | Admin or the user | Delete a user |

### Calendars

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/calendars` | Authenticated | Create a calendar (the owner is the authenticated user) |
| GET | `/calendars` | Authenticated | List your calendars |
| GET | `/calendars/{id}` | Owner | Show a calendar |
| PUT | `/calendars/{id}` | Owner | Update a calendar |
| DELETE | `/calendars/{id}` | Owner | Delete a calendar |

### Members

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/members` | Calendar access | Create a member (`calendar_id` in the body) |
| GET | `/members?calendar_id=` | Calendar access | List the members of a calendar |
| PUT | `/members/{id}` | Calendar access | Update a member |
| DELETE | `/members/{id}` | Calendar access | Delete a member. Returns `409` if the member has appointments |

A member can have no date of birth (a pet, the household).

### Appointments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/appointments` | Calendar access | Create an appointment (`calendar_id` in the body) |
| GET | `/appointments?calendar_id=` | Calendar access | List the appointments of a calendar, ordered by start date |
| GET | `/appointments/overlaps` | Calendar access | Appointments that collide with a proposed time |
| GET | `/appointments/next?calendar_id=` | Calendar access | The next upcoming appointment |
| GET | `/appointments/{id}` | Calendar access | Show an appointment with its members |
| PUT | `/appointments/{id}` | Calendar access | Update an appointment |
| DELETE | `/appointments/{id}` | Calendar access | Delete an appointment |

**Create an appointment**

```json
{
    "calendar_id": 1,
    "title": "Dentist",
    "description": "Check-up",
    "start_date_time": "2026-12-01 10:00:00",
    "end_date_time": "2026-12-01 11:00:00",
    "is_highlighted": true,
    "member_ids": [1, 2]
}
```

Only `calendar_id`, `title` and `start_date_time` are required.

- If `end_date_time` is not sent, the appointment lasts **30 minutes**.
- `member_ids` must be members of the same calendar. On update, a `member_ids` list replaces the current members.
- Dates are stored in UTC and returned in ISO 8601.
- An appointment has no status: deleting it cancels it.

**List filters** (all optional, they can be combined):

| Parameter | Description |
|---|---|
| `member_id` | Only appointments with this member |
| `start` | Appointments starting on or after this day |
| `end` | Appointments starting on or before this day (the whole day is included) |

The names `start` and `end` are the ones FullCalendar sends.

**Overlaps**

`GET /api/appointments/overlaps?calendar_id=1&start_date_time=2026-12-01 10:30:00&end_date_time=2026-12-01 11:30:00`

Returns the appointments of the calendar that overlap the proposed time **or are less than one hour away from it**. 
An appointment exactly one hour apart does not collide. 
If `end_date_time` is missing, 30 minutes are assumed. 
`appointment_id` is optional. Send the id of the appointment you are editing so it does not collide with itself.
This endpoint only warns: creating an overlapping appointment is always allowed.

**Example with the seed data**

The seeder creates two overlapping appointments on 18 December 2026:

- `Dentist`: 12:00 – 13:00
- `School meeting`: 11:30 – 12:30

Log in as `ana@example.com`, she is the owner of calendar 1.

To see the overlap detection, open Postman, choose the **GET** method and use this URL (token from login is needed):

`GET /api/appointments/overlaps?calendar_id=1&start_date_time=2026-12-18 11:45:00&end_date_time=2026-12-18 12:15:00`

It returns both appointments.

**Next appointment**

`GET /api/appointments/next?calendar_id=1` returns `{"appointment": {...}}`, or `{"appointment": null}` if there are no upcoming appointments.

## Response codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | Deleted (no body) |
| 401 | Missing or invalid token |
| 403 | Authenticated, but not allowed to do this |
| 404 | The resource does not exist |
| 409 | Conflict (a member with appointments cannot be deleted) |
| 422 | Validation error. The body has `message` and `errors` per field |

## Testing

```bash
php artisan test
```
Tests are Pest feature tests that run against an in-memory SQLite database, so your MySQL data is never touched. 

| Case | Status |
|---|---|
| No token | 401 |
| Wrong user | 403 |
| Success | 200, 201 or 204 |
| Validation errors | 422 |
| Missing resources | 404 |

## Postman documentation

The collection and the environment are in `docs/postman/`:

- `Morrow_API.postman_collection.json`
- `Morrow_local.postman_environment.json`

Import both into Postman and select the `Morrow local` environment. 
The `Login` request has a post-response script that stores the token in the `token` variable, so after logging in the rest of the requests are authenticated automatically. 
Every endpoint has a description and saved example responses.


## Development workflow

- One branch per endpoint (`feature/verb-resource`) and a pull request into `dev`.
- TDD: a failing test first (red), then the minimum code to pass it (green), with a commit for each step.
- Commit prefixes: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`.


## Future work

- Calendar sharing and invitations are not implemented: only the owner has access to a calendar.
- Registration does not ask for a password confirmation or a password strength rule.
- `is_highlighted` is stored but there is no filter for it yet. Filtering by highlight is planned for the front end.

## Author

**CAROLINA SAINZ**

- Repository: [github.com/cscmx/morrow](https://github.com/cscmx/morrow.git)
- Contact: https://www.linkedin.com/in/carolinasainz/
