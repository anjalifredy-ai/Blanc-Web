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
