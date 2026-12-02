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

- Never commit directly to `main`. Never merge; the owner merges on GitHub.
- Create one branch per feature area from the latest `main`:
  `git switch main && git pull && git switch -c <branch>`
- Use branch names `feat/<area>`, `fix/<what>`, `docs/<what>`, or `chore/<what>`.
- Keep commits small and use Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, or `chore:`.
- Before every commit, run `npm run typecheck`, `npm run lint`, and `npm test`.
- Stage specific files with `git add <paths>`. Never stage `.env` or secrets. Check `git status` before committing.
- When the branch is done, run `git push -u origin <branch>`, then stop and report the branch name, commits, what was built, what is stubbed, and assumptions.
- If docs and code disagree, update the docs in the same branch.
