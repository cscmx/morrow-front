# Morrow front

Follow these documents in every task:

@REQUIREMENTS.md
@CONSTRAINTS.md
@AI_RULES.md

API docs are in `docs/API_README.md` and `docs/postman/`.
If something is unclear or contradictory, ask before writing code.
Never delete branches. Keep all feature branches after merging.
After every "shadcn add": uninstall the "cn" package if it comes back, and import cn from "@/lib/utils".
Read docs/PLAN.md for the commit list.
Never edit or create files with sed, python or cat/heredoc. Always use Edit/Write.
Before each command or edit, explain in one short line what it does and why.
Never merge branches. I merge them into dev myself.
Lint with npm run lint (oxlint). Never run eslint.
Never chain checks (tsc, lint, tests) with git commit in one command.
Run checks first, show results, then commit separately. Add files by name, never -A or -a.
Never look for or install browser automation (Playwright, Puppeteer). I test in my browser.