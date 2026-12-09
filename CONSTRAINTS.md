# MORROW - Frontend Constraints

## 1. Tech Stack (Strict)
- **Framework**: React 18+ (via Vite).
- **Language**: TypeScript (Strict mode).
- **Styling**: Tailwind CSS.
- **UI Components**: shadcn/ui (use this for Modals, Selects, Popovers, Buttons, Cards).
- **Calendar**: FullCalendar (`@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/timegrid`, `@fullcalendar/list`, `@fullcalendar/interaction`).
- **Icons**: Lucide React (standard with shadcn).
- **HTTP Client**: Axios (create an instance with `baseURL` and an interceptor to attach the Bearer token).
- **State**: React Context or Zustand (keep it simple).

## 2. API Information
- Base URL: `http://localhost:8000/api` (Configure via `.env` as `VITE_API_URL`).
- Auth: `Bearer {{token}}` header.
- Endpoints: Refer to `docs/postman/Morrow_API.postman_collection.json` for exact payloads.
- **Date Format**: The backend expects dates in `YYYY-MM-DD HH:mm:ss` format. FullCalendar gives ISO strings, so you must format them before sending via Axios.
- **Date Mapping**: Map FullCalendar's `start` and `end` to the API's `start_date_time` and `end_date_time` respectively.

## 3. Visual Identity & Design System
- **Branding**: The app name is "MORROW". Display it in the top-left corner with clean, modern typography.
- **Background**: Soft mesh gradient inspired by the reference image (cream, pale lavender, soft peach).
- **Reference image**: `assets/` (use it for the background gradient and the overall mood).
- **Cards/Modals**: Pure white with very soft shadows (`shadow-sm` or `shadow-md`), high border radius (`rounded-xl` or `rounded-2xl`).
- **Typography**:
  - Headers/Greetings: Serif font (e.g., `Playfair Display` or `Lora`).
  - UI/Data: Sans-serif font (e.g., `Inter`).
- **Dark Mode**: Not included in this version. Do not implement it.

## 4. Color System Strategy
- **Text**: Use a dark, high-contrast gray/black for readability.
- **Calendar & Member Colors**: For calendar events, member avatars, and tags, rotate through ONLY these specific pastel hex codes:
  - Pink: `#E39AA8`
  - Lavender: `#A7AADD`
  - Blue: `#7FA2DA`
  - Mint: `#B7DAD3`
  - Peach: `#F0CDBA`
  - Yellow: `#FDE68A`
- **Strict Rule**: Do NOT use these pastel colors for text. Pastels are only for backgrounds of tags/events. Do not use default FullCalendar colors.
- **Appointment color**: Use the color of the first member of the appointment. If it has no members, use a neutral light gray.