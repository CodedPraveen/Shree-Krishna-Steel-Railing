# Agent Rules

## Source of truth

The Markdown files in `docs/` define the product, business rules, architecture, API contract, and delivery plan. Before changing code, read the relevant docs. When code changes the documented behavior, update the docs in the same change. Do not silently invent business rules; record unresolved decisions in `docs/12-open-questions.md`.

## Stack and structure

- TypeScript throughout.
- Next.js for frontend and backend.
- Postgres with Prisma for application data.
- Supabase for database hosting and photo storage unless the open hosting decision changes.
- AWS or a comparable host for deployment.
- Keep UI, server actions/API handlers, domain logic, database access, validation, and tests in clearly separated folders. Follow the structure in `docs/05-architecture.md`.
- Use PascalCase for React components, camelCase for functions and variables, and kebab-case for route segments and Markdown filenames.

## Testing

Run formatting, type checking, unit tests, integration tests, and end-to-end tests appropriate to the change. Any change to site status, payment, bonus, permissions, OTP, KYC, or audit logging must include regression coverage. See `docs/11-testing-strategy.md`.

## Security

Authorize every server route/action, not just the UI. Enforce partner data isolation server-side. Validate and normalize mobile numbers, prevent duplicate customer mobiles, rate-limit OTP and notifications, protect secrets, minimize KYC data, and audit status, approval, and bonus-payment changes. Never log OTPs or sensitive KYC values.

## Change discipline

Do not add payment collection, materials tracking, or profit/loss tracking unless the product docs are explicitly updated and the owner approves the scope. Keep offline payments as records only. Update docs and tests with any behavior change.

## Git workflow

- Work only on the long-lived branch `dev`. Never commit to `main`. Never merge, and never delete branches. The owner merges the PR from `dev` into `main` on GitHub using “Create a merge commit”.
- First step of every task: `git switch dev && git fetch origin && git merge origin/main` so `dev` has everything merged into `main`, then `git pull origin dev`.
- One task per PR: do only the task given, then stop.
- Keep commits small and use Conventional Commits: `feat:`, `fix:`, `test:`, `docs:`, or `chore:`. Before each commit, run `npm run typecheck`, `npm run lint`, and `npm test`. Lint must have no warnings.
- Stage specific files. Never stage `.env` or secrets. Check `git status` before committing.
- Finish with `git push origin dev`, then stop and report the commits, what was built, what is stubbed, and assumptions.
- Docs and code must agree. Update docs in the same task.
