# MORROW - Frontend Requirements

**App Name:** MORROW

## 1. Project Overview
A Single Page Application (SPA) for a family calendar API. The app allows users to manage their calendar, add members (people, pets, household), and schedule appointments. The UX must feel fluid, modern, and stress-free, inspired by iOS Calendar and Notion Calendar.
- **Out of scope**: Managing calendars (rename, delete) and calendar selection. The app uses a single calendar per user.

## 2. User Authentication & Session
- **Landing Page**: A public view shown when the user is not logged in (or after logging out).
    - **Content**: The MORROW logo, the slogan *"Your days, thoughtfully arranged"*, and a prominent "Log in / Get Started" button.
    - **Behavior**: Clicking "Logout" from the Settings menu redirects the user to this Landing Page.
- **Login/Register**: One unified screen with a toggle between "Log in" and "Register".
- **Storage**: Save the Bearer token and the `user` object (from the login/register response) in `localStorage`. Use it for the greeting. There is no "current user" endpoint.
- **Session Expiry**: If any API request returns `401 Unauthorized`, clear the token and redirect the user to the Landing/Login page automatically.
- **Logout**: Available in the Settings menu.
- **First calendar**: A new account has no calendars, and every other endpoint needs a `calendar_id`. After login, call `GET /calendars`. If the list is empty, create one with `POST /calendars` (name: "My calendar"). Use the first calendar of the list for everything. There is no calendar selector in this version.

## 3. Core Layout & Navigation

### 3.1. Desktop Layout
- **Top Left**: MORROW logo/name.
- **Top Right**: Live Date & Time widget (e.g., "Monday, Dec 7 - 10:45 AM").
- **Left Sidebar**:
    - Mini-calendar (for quick month navigation).
    - Member list (with their assigned pastel color dots).
    - "Upcoming Appointments" list.
    - **Bottom Left**: Settings button that opens a popover menu upwards (Logout).
- **Main Center Area**:
    - **Topbar**: View toggles (Day, Week, Month, List), Date Range Picker, "Highlights only" toggle, and a prominent "+ New Appointment" button.
    - **Main View**: FullCalendar component taking the remaining space.

### 3.2. Mobile/Tablet Layout (iOS Style)
Used below 1280px (Tailwind `xl`). Desktop layout (3.1) is unchanged.
- **Header (one line)**: Hamburger menu (left) | month title in serif with prev/next arrows | "⋯" menu (right).
  The "⋯" menu (popover) has Month, List and Today. There is no clock on mobile (the phone shows the time).
- **Views**: Month and List only. If the view is Day or Week when the screen gets smaller, it switches to Month.
- **Main View**: FullCalendar takes the full width. Month shows the whole month with square-ish cells and natural
  height; List is an agenda in natural height. The page scrolls.
- **Selected day**: Tapping a day selects it (tapping no longer creates). Below the calendar, a list shows that day's
  appointments ("Today · Wed 9" by default), followed by the "Upcoming" list. Both lists are hidden in the List view.
- **Bottom Right**: Floating Action Button (FAB) with a "+" to create a new appointment on the selected day.
- **Drawer (from the hamburger)**: Members (with "No members"), "Highlights only" toggle and Settings (Logout).
  No mini-calendar. Settings sits in the drawer, not as a bottom-left button.
- **Appointment form**: Bottom Sheet (see 4.1).
- **Filters**: Member, "No members" and "Highlights only" live in the drawer.

## 4. Features & Modals

### 4.1. Appointments (CRUD)
- **Create/Edit**: Use a Modal (Desktop) or Bottom Sheet (Mobile). Fields: Title, Description, Start Date/Time, End Date/Time (optional), Highlight (boolean), Members (multi-select).
- **Delete**: Require confirmation via a modal.
- **Overlap Warning (Crucial)**: Before saving a new or edited appointment, the frontend MUST call `GET /api/appointments/overlaps`. If it returns conflicts, show a warning banner/modal: *"This time overlaps with existing appointments. Do you want to continue?"* (Allow them to proceed).
- **Filtering**:
    - By Member: Clicking a member in the sidebar filters the calendar.
    - By "No Members": A frontend-only filter that hides appointments with `members.length > 0`.
    - By Highlight: Toggle in the top bar.
    - By Date: Handled natively by FullCalendar (`start` and `end` params mapped to the API).

### 4.2. Members (CRUD)
- **Form**: Name, Date of Birth (optional), Category (free text input with autocomplete/datalist based on existing categories in that calendar to prevent duplicates), Color (color picker).
- **Delete**: If the API returns `409 Conflict`, show a modal explaining: *"This member cannot be deleted because they have appointments assigned."*

## 5. Visual Identity (Soft UI)
- **Background**: Soft mesh gradient inspired by the provided reference image (cream, pale lavender, soft peach).
- **Cards/Modals**: Pure white with very soft shadows (`shadow-sm` or `shadow-md`), high border radius (`rounded-xl` or `rounded-2xl`).
- **Calendar & Member Colors**: Use ONLY these pastel hex codes: `#E39AA8` (Pink), `#A7AADD` (Lavender), `#7FA2DA` (Blue), `#B7DAD3` (Mint), `#F0CDBA` (Peach), `#FDE68A` (Yellow).
- **Text**: Dark gray/black for high readability.
- **Typography**:
    - Headers/Greetings: Serif font (e.g., Playfair Display or Lora).
    - UI/Data: Sans-serif font (e.g., Inter).