# MORROW - AI Rules of Engagement

## 1. How you must behave
- **Read this file before writing any code.** Apply all rules in every interaction.
- **Plan first, code second**: Before writing any code, explain what you are going to do and wait for my approval.
- **Step-by-step**: Do not write more than 1 or 2 files per response. Stop, explain what you did, and wait for my confirmation to continue.
- **Ask, don't assume**: If a design or technical decision is not specified in the requirements, ask me. Do not invent features.
- **No new dependencies**: Do not install any new library without asking me first. If you think a new library is needed, justify why standard tools or shadcn/ui are not enough.
- **Do not refactor working code** unless explicitly requested.

## 2. Git Commit Strategy
- Before writing the first line of code, give me a **numbered list of the commits** we are going to make to build this app (e.g., 1. Setup, 2. Layout shell, 3. Login page, etc.).
- Wait for my approval on this list.
- We will work commit by commit (atomic commits). Once a commit is finished and tested, we move to the next one.

## 3. Testing Strategy (Minimalist)
- **Do NOT use the full TDD cycle (Red/Green).** Write the implementation and the test together.
- **Test only critical logic:**
  - Authentication (login, token storage, 401 redirect).
  - Date formatting (mapping FullCalendar dates to the API format).
  - Overlap warning logic.
- **Do NOT write tests for**: UI components, buttons, styling, or simple rendering.