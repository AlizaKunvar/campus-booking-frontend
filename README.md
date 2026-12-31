# Lab Loan Desk: CSC337 Lab Final (Next.js frontend)

> The exam did not provide an API base URL, so `API_BASE_URL` points to a stand-in API with the same endpoints, status codes and test users (`student1`/`staff1`, password `pass1234`). It is served by this same app at `/api/v1/*` (`src/app/api/v1/[...path]/route.ts`), so the Vercel deployment is self-contained. Locally, `npm run mock-api` runs the same stand-in on port 4000.

Aliza, FA23-BCS-014 | Variant 0: Lab equipment (A) / Loan (B) / 409 "Not enough units left"

## 1. Run locally
    cp .env.example .env.local        # then edit API_BASE_URL + NEXTAUTH_SECRET
    npm install
    npm run dev                        # http://localhost:3000

No exam API reachable? Use the built-in stand-in: `npm run mock-api` (port 4000), with `API_BASE_URL=http://localhost:4000`.
Test users: `student1` / `pass1234`, `staff1` / `pass1234`.

## 2. Tests
    npm test            # Jest + React Testing Library (+ Route Handler test)  -> screenshot to evidence/tests.png
    npm run test:e2e    # Playwright; first time: npx playwright install chromium

## 3. Health + logging evidence
    curl -i -H "x-correlation-id: exam-FA23-BCS-014" http://localhost:3000/api/health
Server console prints pino JSON lines that all contain `"correlationId":"exam-FA23-BCS-014"`.

## 4. Deploy (Vercel)
1. Push to GitHub. 2. Vercel > Add New Project > import the repo.
3. Environment Variables: `API_BASE_URL` (origin of the exam API), `NEXTAUTH_SECRET` (`openssl rand -base64 32`), `NEXTAUTH_URL` (your https://xxx.vercel.app URL).
4. Deploy, then open `/`, `/resources`, `/api/health`.

## Where to change things
- Your full name in the footer: `src/lib/student.ts`
- API field names (if they differ from my guesses): `src/lib/normalize.ts`
- Request body of POST /bookings (`{resourceId, quantity}`): `src/app/api/bookings/route.ts` passes the browser body through; the form sends it from `src/lib/hooks.ts`
