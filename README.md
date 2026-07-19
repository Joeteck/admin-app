# Community Mart — Admin App

React Native (Expo Router, SDK 57) + TypeScript. Talks to the Community Mart backend you already
have running.

## What's implemented (Phase 3 of the dev breakdown)

- Phone + OTP login, restricted to `STAFF` / `OWNER` / `SUPER_ADMIN` accounts (customers who log in
  get an "access restricted" screen, not the app)
- **Dashboard** — orders today, revenue today, pending/packing/out-for-delivery counts, low-stock
  alert list, recent orders
- **Orders** — filterable queue by status, order detail with customer/address/items, one-tap
  advance to the next status (`NEW → CONFIRMED → PACKING → READY → OUT_FOR_DELIVERY → DELIVERED`),
  cancel with confirmation, and in-place quantity editing while an order is still `NEW`/`CONFIRMED`
- **Inventory** — searchable product list with stock + availability, add/edit product, stock
  adjustment (add/remove with a reason) that goes through the same inventory ledger as the backend
- **Purchases** — log a supplier restock (add a supplier inline if needed), which automatically
  feeds the inventory ledger and increases stock — same as the backend's `PurchasesService`
- **Push notifications** — registers an Expo push token with the backend once logged in, so new
  order alerts arrive as native notifications
- **Profile** — shows role, logout

Deferred to later phases (per the build guide — not built on purpose): payment screens, delivery
rider assignment, multi-store switching, analytics, AI features.

## 1. Verified in this build

- `npm install` — clean
- `npx tsc --noEmit` — zero errors
- `npx expo export --platform android` — **the app bundled successfully end to end (1,409
  modules, zero bundler errors)**. This is the strongest check I could run without a device/simulator
  attached — it confirms every screen, hook, and import actually resolves and Metro can produce a
  working JS bundle. I could not launch it on an actual emulator inside this sandbox (no display),
  so the one thing I haven't seen with my own eyes is the UI rendering — that's the first thing to
  check on your end.
- Two `expo-doctor` checks fail here only because they call Expo's own API
  (`api.expo.dev`), which this sandbox can't reach — same category of restriction as the Prisma
  engine download from before, not a project issue.

## 2. Setup

```bash
npm install
```

Then point it at your backend. Open `.env` and set:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
```

**Important — "localhost" doesn't always mean what you'd expect on a phone/emulator:**
- **Web browser** (`npm run web`) or **iOS Simulator**: `http://localhost:3000/api/v1` works as-is.
- **Android Emulator**: use `http://10.0.2.2:3000/api/v1` instead — the emulator's `localhost` is
  the emulator itself, not your PC.
- **Physical phone via Expo Go**, same Wi-Fi as your PC: use your PC's LAN IP, e.g.
  `http://192.168.1.42:3000/api/v1`. Find it with `ipconfig` (Windows) — look for "IPv4 Address"
  under your Wi-Fi adapter.

Make sure your backend's `main.ts` CORS is open (it already is — `cors: true`) and that your
backend is actually running (`npm run start:dev` in the backend folder) before testing.

## 3. Run it

```bash
npx expo start
```

This opens the Expo CLI with a QR code. From there:
- Press `a` to open in a connected Android emulator/device
- Press `i` to open in iOS Simulator (macOS only)
- Press `w` to open in a web browser (fastest way to sanity-check screens without a device)
- Or scan the QR code with the **Expo Go** app on your phone

## 4. Test it against your backend

1. Make sure the backend is running and you've completed its own setup (Prisma generate,
   migrate, seed).
2. Log in with the seeded super admin: phone `+2348000000000`. Watch your **backend terminal**
   for the `[DEV OTP] +2348000000000 -> 123456` line — enter that code.
3. You should land on the Dashboard. If it's empty, that's expected until you've placed a test
   order from the customer side (not built yet) — you can still add products and log purchases
   from this app to populate it.
4. Try: Inventory → add a product → Purchases → log a restock against it → Inventory → confirm
   stock went up → tap the product → adjust stock down manually with a reason.
5. Order testing requires an order to exist first. Easiest way right now: use the Swagger UI
   (`http://localhost:3000/api/docs`) to `POST /orders` as a customer account, then come back to
   this app's Orders tab to process it through the statuses.

## 5. If something doesn't render or crashes on your device

That's the most likely place for a real bug to surface, since I could verify the bundle builds but
not the live UI. If you hit an error:
1. Check the Metro terminal output first — it usually names the exact file/line.
2. Send me the error text and which screen it happened on, and I'll fix it directly.

## 6. Project structure

```
app/                        expo-router file-based routes
  _layout.tsx                root providers (React Query, Auth)
  index.tsx                  auth-state redirect
  login.tsx  verify.tsx      OTP login flow
  (tabs)/
    _layout.tsx               tab bar + role guard
    dashboard.tsx
    orders/  index.tsx [id].tsx
    products/  index.tsx new.tsx [id].tsx
    purchases.tsx
    profile.tsx
src/
  api/                       one typed module per backend resource (axios calls)
  hooks/                     React Query hooks wrapping the api/ modules
  lib/
    api-client.ts             axios instance, auth header injection, refresh-on-401
    auth-context.tsx          auth state, OTP login, logout
    secure-storage.ts          token persistence (expo-secure-store)
  components/                shared UI: Button, Card, TextField, StatusPill, ScreenContainer, ProductForm
  theme/tokens.ts            design tokens — safety orange (#FF6600) as primary, spacing, typography
  types/models.ts            TypeScript types mirroring the backend's Prisma schema
```

## 7. Working conventions followed

- TypeScript strict mode, no `any` in any resolver/service code — all API responses and callback
  params are explicitly typed against `src/types/models.ts`.
- Naming matches the backend exactly: `OrderStatus`, `Availability`, `LedgerReason` string unions
  in `src/types/models.ts` mirror the Prisma enums character-for-character, so a status string used
  here can never silently drift from what the database stores.
- One typed `api/*.ts` module per backend resource, consumed only through `hooks/*.ts` — screens
  never call `axios`/`apiClient` directly, so validation and error shape stay consistent everywhere.
