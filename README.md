# Blanc Studios website

React + TypeScript + Vite. Pages: Home, Download, Features, FAQ, About, Developers, Store (coming soon).

```
npm install
npm run dev      # local
npm run build    # type-check + production build into dist/
```

## Ads
Copy `.env.example` to `.env` (or set the same vars in Vercel) and fill `VITE_ADSENSE_CLIENT` and `VITE_ADSENSE_SLOT`. Without them the ad slots show placeholders.

## Deploy
Import the repo in Vercel (framework: Vite). Add the two env vars above.

## Store payments (Razorpay + Supabase)
1. In Supabase, open the SQL editor and run `supabase/store.sql`.
2. In Vercel (Project → Settings → Environment Variables, mark the secret ones **Sensitive**) add:
   - `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (use test keys first)
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   Never paste these into chat or commit them.
3. Redeploy. `/api/create-order`, `/api/verify-payment` and `/api/redeem` start working.

Prices live in `src/store/prices.ts` (rupees). The server re-prices every order from that file.
