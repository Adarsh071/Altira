# Altira – Luxury Perfume Store (React + Vite)

## Run
```
npm install
npm run dev
```
Open http://localhost:5173

## Pages
- `/` – Home
- `/product/:id` – Product description (click any bottle image or name)

## Notes
- Bottles are SVG components in `src/components/PerfumeBottle.jsx`.
  To use real photos, replace `<PerfumeBottle />` with `<img src="/images/xyz.png" />` (put files in `public/images`).
- Products live in `src/data/products.js`.
- Cart is saved in localStorage (`altira_guest_cart`).
