# MORROW - Commit Plan

Atomic commits, in order; each ends with a working app.

1. **chore: scaffold app.** ✅ DONE. Vite + React + TS strict + Tailwind + shadcn
init, fonts, mesh background, `.env.example`, `.gitignore` (adds
`.DS_Store`). Libs: react, vite, typescript, tailwindcss, shadcn base
(radix-ui, class-variance-authority, clsx, tailwind-merge, lucide-react,
tw-animate-css).
2. **feat: API client and auth core.** ✅ DONE. axios instance, interceptors,
AuthContext, token/user storage, 401 handling, **tests**. Libs: axios, plus
vitest (+ @testing-library/react, jsdom). Vitest approved.
3. **feat: landing and login/register.** ✅ DONE. Landing page, unified auth form,
errors from 422/401. React Router routes: `/` Landing, `/login` auth form,
`/calendar` protected placeholder, with a tested `ProtectedRoute`. Uses shadcn
button, input, card, label. Libs: react-router.
4. **feat: calendar bootstrap and empty shell.** ✅ DONE. GET /calendars, create "My
calendar" if empty, greeting, Settings popover with Logout, return to
Landing. Uses shadcn popover. No new libs.
5. **feat: basic calendar.** ✅ DONE. FullCalendar (month/week/day/list) loading
appointments by `start`/`end`, date formatter **tested**, event color from
the first member (neutral gray otherwise). Libs: @fullcalendar/react, core,
daygrid, timegrid, list, interaction.
6. **feat: appointments create/edit/delete (desktop).** ✅ DONE. Modal form,
click-date and click-event, delete confirmation, **overlap check with warning
(tested)**. Uses shadcn dialog, switch, textarea (select comes in item 7).
7. **feat: members CRUD.** ✅ DONE. Sidebar member list with color dots, form (name,
DOB, category datalist, color swatches), 409 modal, members multi-select in
the appointment form. No new libs.
8. **feat: desktop layout complete.** ✅ DONE. Logo, live clock, mini-calendar,
upcoming list, topbar (view toggles, date range title, "+ New Appointment").
Mini-calendar is a small FullCalendar daygrid. No new libs.
9. **feat: filters.** ✅ DONE. By member (API `member_id`, single select), "No members"
(frontend, exclusive chip), "Highlights only" (frontend). Upcoming follows the filters.
List view is an agenda: from today for 12 months, no prev/next, title "Upcoming".
No new libs.
10. **feat: responsive mobile.** ✅ DONE. Mobile/tablet layout below `xl` (1280px), desktop
unchanged. One-line header: hamburger drawer (shadcn Sheet: members, "No members",
"Highlights only", Settings), month title with arrows, "⋯" menu (Month, List, Today). No
clock. Square month cells, list view in natural height. Tapping a day selects it and shows
its appointments, then Upcoming, below the calendar (hidden in List view). FAB creates on
the selected day. Appointment form as bottom sheet; end auto-fills to start + 30 min
(`addMinutes`, tested). Uses shadcn sheet. No new libs.
11. **style: polish.** Empty/loading/error states, toasts, highlight styling,
final visual pass, README with run instructions. Review event and UI colors.
Improve list view format.
Optional: API appointments_count on members, to warn before delete instead of after.
Optional: details popover on event click (view before edit).
Optional: swipe to change month on mobile.
Optional: Review mobile form sheet height (iOS-like near full height) after using it.
Optional: Review mobile month title size after using it.
Optional: "+ New member" chip in the appointment form that opens MemberFormDialog
and selects the new member after saving.
Optional (API): include appointments that start before the range and end inside it
(index filters by start_date_time >= start).
12. **feat: keep the duration.** ✅ DONE. In the appointment form, changing the start keeps the
current duration (end moves with it), like iOS Calendar; changing the end changes the duration
the next start change keeps. Empty end = start + 30 min. Save always sends `end_date_time`
(start + 30 min if empty). `minutesBetween` and `endForStartChange` tested. Weeks start on
Monday (`firstDay: 1`) in the main and mini calendars. API untouched.

## Future (after the course)

- Lighter member palette (needs seeder update).
- Theme choice: pastel or neutral background.
- Desktop list view: highlight the tapped appointment with a pale yellow background, like a real highlighter.
- Keyword search (title/description), like iOS; needs a q param in the API.
- Start and end in one combined picker, like iOS (custom component).
- Tap the month title to pick month/year, like iOS.
- All-day appointments: API is_all_day column + validation; form 'All day' switch hides times;
  FullCalendar allDay. All-day events don't count as overlaps.
- Let the user choose the first day of the week (settings).
- Member category: when saving, if it matches an existing category ignoring case and spaces,
  reuse the existing spelling (avoid 'Pet' and 'pet' in the data).
- (API, after grading) Make end_date_time consistent: optional with a 30-min default in store,
  update and overlaps; move the default into one helper.
