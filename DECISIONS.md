# DECISIONS.md: rendering strategy per page

Student: Aliza, FA23-BCS-014 | Variant 0: A = lab equipment, B = loan

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`dynamic = "force-static"`) | Content never changes per user or per minute. Built once, served from the CDN, fastest possible. |
| `/resources` | **SSR** (`dynamic = "force-dynamic"`, fetch `no-store`) | Search text and page number come from the URL, and available units change every time someone borrows. A cached copy would show stock that is already gone. |
| `/resources/[id]` | **ISR** (`revalidate = 60`, `generateStaticParams`) | Detail pages are read far more often than the stock changes. They are pre-built, then rebuilt in the background at most once per 60 s, so a visitor never waits for the API. 60 s of staleness is acceptable because the booking form re-checks stock and the API returns 409 if the page was out of date. Unknown ids call `notFound()`, which shows the custom 404. |
| `/dashboard` | **Server Component shell + Client Component** (`DashboardClient`) | Needs the logged-in user, so it cannot be static. Loans are loaded and updated in the browser with TanStack Query (loading/error states, optimistic create with rollback), which needs client state and event handlers. |
| `/login` | **Client Component** form inside a static page | `signIn()` and form state run in the browser. |
| `/staff` | **SSR** (`force-dynamic`) | Per-user, role-gated data. Role is checked in middleware and again inside the Server Component and the Route Handler. |

## Other decisions
- **Server Components by default.** Only `Providers`, `Navbar`, `BookingForm`, `DashboardClient`, `LoginForm` and `StaffStatusForm` use `"use client"`, because they need hooks, state or browser events.
- **The access token never reaches the browser.** NextAuth keeps it in the encrypted JWT cookie. The browser calls this app's Route Handlers (`/api/bookings`, `/api/staff/...`), which read the token on the server and forward the request to the API. This also avoids CORS.
- **API errors pass through unchanged** (`lib/proxy.ts`), so the 409 text "Not enough units left" is exactly what the API sent.
- **Correlation ID.** Middleware creates or reuses `x-correlation-id`; Route Handlers log with pino using that ID.
