# Content guide

How to change what is on the site. After any change: check with `npm run dev`, then follow [DEPLOYMENT.md](DEPLOYMENT.md).

- [Find the right file](#find-the-right-file)
- [Editing safely](#editing-safely)
- [Change a normal price](#change-a-normal-price)
- [Run a promo](#run-a-promo)
- [Change only a promo price](#change-only-a-promo-price)
- [Next Christmas](#next-christmas)
- [Update a sample report](#update-a-sample-report)
- [Add a video testimonial](#add-a-video-testimonial)
- [Replace the How It Works video](#replace-the-how-it-works-video)
- [Edit the FAQ](#edit-the-faq)
- [Other changes](#other-changes)
- [Once a year](#once-a-year)

## Find the right file

| Change | File |
|---|---|
| Normal prices, test descriptions, brochures | `lib/products.ts` |
| Promo prices, dates, popup and bar text | `lib/promo.ts` |
| WhatsApp number, phone, email, address, social links | `lib/site.ts` |
| Menu and footer legal links | `lib/site.ts` |
| FAQ | `lib/faqs.ts` |
| How It Works steps | `lib/steps.ts` |
| Testimonials, written and video | `lib/testimonials.ts` |
| Sample reports | `lib/reports.ts` |
| Report profiles (Derma, Wellness...) | `lib/profiles.ts` |
| Terms, refund policy, disclaimer | `app/terms/`, `app/refund-policy/`, `app/disclaimer/` |
| Homepage headline and the 3 numbers | `components/home/Hero.tsx` |
| Why MGRC reasons | `components/home/WhyMgrc.tsx` |
| Homepage logo slider | `components/home/FeaturedCollaborators.tsx` |
| Combo Package and Personalised Supplements | `components/MoreWaysToOrder.tsx` |
| Example chat replies | `components/home/story/FinaleChat.tsx` |
| Landing page, normal | `components/landing/Landing.tsx` |
| Landing page, Christmas | `components/christmas/ChristmasLanding.tsx` |
| Page title and description on Google | `metadata` at the top of each `app/.../page.tsx` |

Can't find some text? In VS Code press `Ctrl + Shift + F` and search for it.

## Editing safely

- Change only what is **inside the quotes**: `price: "RM2200"`.
- Keep every comma, quote and bracket.
- Write prices as `RM2200`, with no space or comma. The site adds the comma.
- Don't change an `id`, such as `"origene"`. Other files and web addresses use it.

## Change a normal price

In `lib/products.ts`, find the test, then its `packages`:

```ts
packages: [
  { tier: "Essential", includes: ESSENTIAL, price: "RM2200" },
  { tier: "Premium", includes: PREMIUM_HARDCOVER, price: "RM2450" },
],
```

PGx bundle prices are in the same file, under `dtect-pgx` → `bundles`.

If a promo is running, check `lib/promo.ts` too, because the discount will change.

## Run a promo

Everything is in `lib/promo.ts`. Example of a normal (not Christmas) promo:

```ts
export const promo: Promo | null = {
  id: "raya-2027",                       // must be new for every promo
  name: "Raya Promo",
  start: "2027-03-01T00:00:00+08:00",
  end: "2027-04-01T00:00:00+08:00",      // the moment it stops = end of 31 March
  endLabel: "31 March 2027",             // the date customers see
  prices: {
    origene: { Essential: "RM1800", Premium: "RM2050" },
    littlegeneius: { Essential: "RM1500", Premium: "RM1600" },
  },
  buy2: {},                              // empty = no Buy 2 offer
  bundles: {},                           // empty = normal bundle prices
  bar: "Special prices on ORIGENE® and LittleGENEius",
  popup: {
    eyebrow: "Raya Promo",
    title: "Raya Special",
    subtitle: "Special prices on our genetic tests.",
    line: "Until 31 March 2027.",        // required, but not shown on the site now
  },
};
```

The dates and prices above are only an example.

| Remember | Why |
|---|---|
| Use a new `id` | Browsers remember a closed popup by its `id` |
| Set `end` to 00:00 of the **next** day | `1 April 00:00` means the promo runs through 31 March |
| Change `endLabel` as well | It is separate text, not calculated from `end` |
| Leave a test out of `prices` to keep its normal price | |
| Remove `theme: "christmas"` | Otherwise the snow and Santa come back |

The normal popup shows ORIGENE and LittleGENEius only. To add another test, edit `PRODUCTS` in `components/promo/PromoPopup.tsx`.

**Test it:** set `start` to a past date on your PC, check the site, then put the real date back. Look at the pricing cards, all 3 test pages, the popup, the top bar and `/landing/`.

**When it ends** it switches off by itself. **To stop early**, change `end` to a past time, or use `export const promo: Promo | null = null;`. Then build and upload.

## Change only a promo price

Change it under `prices` (tests) or `bundles` (PGx bundles) in `lib/promo.ts`. The landing page, popup and test pages follow by themselves.

**Then check the discount wording.** Discount = (normal − promo) ÷ normal × 100.

Christmas 2026:

| | Normal | Promo | Discount |
|---|---|---|---|
| ORIGENE Essential | RM2,200 | RM1,100 | 50% |
| ORIGENE Premium | RM2,450 | RM1,350 | about 45% |
| LittleGENEius Essential | RM1,800 | RM900 | 50% |
| LittleGENEius Premium | RM1,900 | RM1,000 | about 47% |
| Dtect PGx Essential | RM2,500 | RM1,250 | 50% |
| Dtect PGx Premium | RM2,600 | RM1,300 | 50% |
| ORIGENE + PGx Essential | RM3,000 | RM1,500 | 50% |
| ORIGENE + PGx Premium | RM3,250 | RM1,625 | 50% |
| LittleGENEius + PGx Essential | RM2,600 | RM1,300 | 50% |
| LittleGENEius + PGx Premium | RM2,700 | RM1,350 | 50% |

Not everything is 50% off, so the site says **"Up to 50% off"**.

## Next Christmas

The Christmas design is kept for reuse. In `lib/promo.ts`, put back `theme: "christmas"` with a new `id`, dates, prices and text.

**If the discount is not 50%**, some words are typed by hand and must be changed too:

| File | Text to change |
|---|---|
| `lib/promo.ts` | `bar`, `popup.title` |
| `components/christmas/ChristmasLanding.tsx` | "Up to 50% off every MGRC genetic test" and "Up to 50% off every test" |
| `app/landing/page.tsx` | Page title and description |

Search the project for `50%` to make sure nothing is missed. The badges and the gold ribbon are calculated by themselves.

To bring back this year's settings, open the history of `lib/promo.ts` on GitHub.

## Update a sample report

The original PDFs live in `report-sources/` on the PC. **Never put them in `public/` or in Git.**

1. Use only a PDF that is approved for the public and marked as a sample.
2. Name it `<id>-<language>.pdf`, e.g. `origene-en.pdf` or `littlegeneius-zh.pdf`, and put it in `report-sources/`.
3. Run (you need [Python](https://www.python.org)):

```bash
pip install pymupdf pillow
python scripts/build-report-pages.py
```

4. If the number of pages changed, update `pages` in `lib/reports.ts`.
5. The cover is a separate image: `public/images/reports/<id>-cover.jpg`.

The script converts every PDF in that folder and replaces the old page images.

## Add a video testimonial

1. Compress the video to 720p MP4. With [HandBrake](https://handbrake.fr), use the "Fast 720p30" preset and tick "Web Optimized".
2. Make a thumbnail JPG in the same shape as the existing ones.
3. Put both in `public/videos/`.
4. Add an entry at the end of `lib/testimonials.ts`:

```ts
{
  product: "origene",            // origene, littlegeneius or dtect-pgx
  title: "Customer testimonial",
  src: "/videos/origene-testimonial-1.mp4",
  poster: "/videos/origene-testimonial-1-thumb.jpg",
  duration: "2:30",
  by: "Name, short description",
},
```

It appears on the homepage and that test's page. The headings are written for parents ("Hear it from parents"). For an ORIGENE or PGx video, change them in `components/VideoTestimonials.tsx` (test page) and `components/home/TestimonialStrip.tsx` (homepage).

GitHub refuses files over 100 MB.

## Replace the How It Works video

Replace these files in `public/videos/`, keeping the **same names**:

- `sample-collection-en.mp4`, `sample-collection-ms.mp4`, `sample-collection-zh.mp4`
- `sample-collection-poster.jpg` (the picture before it plays)

Compress to 720p first.

## Edit the FAQ

In `lib/faqs.ts`. They show in the same order as the file.

```ts
{
  q: "Your question?",
  a: "Your answer.",
  link: { href: "/how-it-works/", label: "See How It Works" },   // optional
},
```

## Other changes

**WhatsApp number:** in `lib/site.ts`, change **both** `whatsappDisplay` (what people see) and `whatsappNumber` (digits only, starting with 60). Then test an Order button.

**Brochure:** replace the PDF in `public/brochures/` using the same file name.

**Any image or video that still looks old after uploading:** browsers keep saved copies. Give the file a new name, such as `-v2`, and update it in the code. For the homepage video, increase `VERSION` in `components/home/HeroVideo.tsx`.

**Image sizes:** the site does not shrink images. Resize them first. Under 300 KB is a good target.

**Collaborator logos:** put the file in `public/images/collaborations/`, then add a line in the file you need:

| Where it shows | File |
|---|---|
| Homepage slider | `components/home/FeaturedCollaborators.tsx` |
| Normal landing page | `components/landing/Landing.tsx` |
| Christmas landing page | `components/christmas/ChristmasLanding.tsx` |

**Add a new test:** add it to `lib/products.ts` and it gets its own page. But the pricing cards, landing pages, popups, combo picker and homepage are designed for 3 tests, so plan for design work too.

## Once a year

- [ ] "22 Years in genomics" is typed by hand in `components/home/Hero.tsx`.
- [ ] Check phone, email, office hours and social links in `lib/site.ts`.
- [ ] Ask Genomics if the prices, FAQ, brochures and legal pages are still correct.
- [ ] Update packages. See [DEPLOYMENT.md](DEPLOYMENT.md#update-nextjs-and-other-packages).

The year in the footer changes when the site is built and uploaded again.
