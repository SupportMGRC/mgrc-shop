# Architecture

How the MGRC Shop is built and why. To change content, see [CONTENT-GUIDE.md](CONTENT-GUIDE.md). To upload, see [DEPLOYMENT.md](DEPLOYMENT.md).

- [The big picture](#the-big-picture)
- [Why it is built this way](#why-it-is-built-this-way)
- [Pages](#pages)
- [Folder by folder](#folder-by-folder)
- [How prices reach the page](#how-prices-reach-the-page)
- [How a promo works](#how-a-promo-works)
- [How an order works](#how-an-order-works)
- [Sample report viewer](#sample-report-viewer)
- [Styling and animation](#styling-and-animation)
- [Outside services](#outside-services)
- [Security and privacy](#security-and-privacy)
- [Known limits](#known-limits)

## The big picture

The site is a **static website**. All pages are made once, on your PC, when you run `npm run build`. The server only hands out finished files.

```mermaid
flowchart LR
  subgraph PC["Your PC"]
    CODE["Code<br/>lib, app, components, public"] -->|npm run build| OUT["out folder<br/>plain HTML, CSS, JS"]
  end
  CODE -->|git push| GH["GitHub<br/>backup and history only"]
  OUT -->|zip, upload by hand| TEST["testshop.mgrc.com.my<br/>staff preview"]
  OUT -->|zip, upload by hand| LIVE["shop.mgrc.com.my<br/>live"]
  WP["www.mgrc.com.my<br/>WordPress, Shop tab"] -->|link| LIVE
  LIVE --> V["Visitor's browser"]
  V -->|Order button| WA["WhatsApp chat<br/>with MGRC"]
```

GitHub and the website are **not connected**. GitHub keeps the code safe. cPanel shows the site.

## Why it is built this way

| Decision | Reason | What it means for you |
|---|---|---|
| Static files, no server code | Runs on normal cPanel hosting, fast, very little to hack or maintain | Every change needs a build and an upload |
| Orders through WhatsApp | No payment gateway for now | No order records on the site. They are in WhatsApp |
| Text and prices in `lib/` | Change once, updates on every page | Don't type prices into components |
| Promo switches on and off in the browser | No upload needed at midnight | Set the dates correctly in `lib/promo.ts` |
| Sample reports shown as images | The PDFs can't simply be downloaded | Run a script when a report changes |
| Separate from the WordPress site | Neither site can break the other | Two sites to look after |

The static setup is in `next.config.ts`:

| Setting | Meaning |
|---|---|
| `output: "export"` | Build plain files into `out/` |
| `trailingSlash: true` | Addresses end with `/`, e.g. `/faq/` is the file `faq/index.html` |
| `images: { unoptimized: true }` | Images are used exactly as they are. **Resize and compress them yourself first** |

Because of this, Next.js features that need a server (API routes, server actions, middleware, automatic image resizing) **do not work here**.

## Pages

Each folder in `app/` is one web address.

| Address | File | Shows |
|---|---|---|
| `/` | `app/page.tsx` | Hero video, Why MGRC, video testimonials, report profiles, How It Works story |
| `/products/` | `app/products/page.tsx` | Pricing cards, PGx bundles, more ways to order, testimonials |
| `/products/origene/` and the other tests | `app/products/[id]/page.tsx` | One page per test in `lib/products.ts` |
| `/products/origene/derma/` and others | `app/products/[id]/[profile]/page.tsx` | One page per profile in `lib/profiles.ts` |
| `/how-it-works/` | `app/how-it-works/page.tsx` | The 4 steps and the sample collection video |
| `/sample-reports/` | `app/sample-reports/page.tsx` | The view-only report viewer |
| `/faq/` | `app/faq/page.tsx` | FAQ |
| `/landing/` | `app/landing/page.tsx` | One-page landing for ads. Shows a Christmas version during a Christmas promo |
| `/terms/`, `/refund-policy/`, `/disclaimer/` | `app/<name>/page.tsx` | Legal pages. The text is in the page file |
| Any wrong address | `app/not-found.tsx` | 404 page |

`[id]` and `[profile]` are placeholders. The build makes one page for each item in the data file.

Files that apply to every page:

| File | Job |
|---|---|
| `app/layout.tsx` | The frame: fonts, promo bar, header, footer, popup, chat button, snow |
| `app/template.tsx` | The gentle fade when moving between pages |
| `app/globals.css` | Colours and most styles |
| `app/christmas.css` | Styles for the Christmas look only |

`components/ShopChrome.tsx` hides the header, footer, popup and chat button on `/landing/`, which has its own.

## Folder by folder

### `lib/`: the content

| File | Contains |
|---|---|
| `products.ts` | Tests, descriptions, **normal prices**, PGx bundle prices, brochures |
| `promo.ts` | The current **promo**: dates, prices, popup and bar text |
| `site.ts` | WhatsApp number, phone, email, address, social links, menu |
| `faqs.ts` | FAQ |
| `steps.ts` | How It Works steps |
| `testimonials.ts` | Written and video testimonials |
| `profiles.ts` | Report profiles (Derma, Wellness...) |
| `reports.ts` | Sample reports and their page counts |
| `collaborations.ts` | Full collaborator list. **Kept, but no page uses it now** |

### `components/`: the parts

| Folder or file | Contains |
|---|---|
| `home/` | Homepage sections |
| `home/story/` | The scrolling How It Works story, and the example chat (`FinaleChat.tsx`) |
| `pricing/` | `PricingShowcase.tsx`: pricing cards, bundle cards and switches. `Roll.tsx`: rolling digits |
| `product/` | Top (`ProductHero.tsx`) and bottom (`ProductMore.tsx`) of each test page |
| `promo/` | Promo popup |
| `christmas/` | Christmas popup, landing page, snow and Santa |
| `landing/` | Normal landing page |
| `notfound/` | 404 page |
| `Header`, `Footer`, `TopBar` | Menu, footer, promo bar |
| `MoreWaysToOrder` | Combo Package and Personalised Supplements |
| `ReportCard`, `ReportViewer` | Sample reports |
| `SampleCollectionVideo` | How It Works video with language tabs |
| `FloatingChat` | Round chat button on inner pages |
| `Motion` | Scroll animations for the whole site |

`home/Collaborations.tsx` and `home/CollaboratorGrid.tsx` are kept but not used on any page.

### `public/`: the files

Files are served from the top of the site: `public/images/mgrc-logo.png` is `/images/mgrc-logo.png` in code.

| Folder | Contains |
|---|---|
| `brochures/` | Brochure PDFs customers can open |
| `images/` | Logos, covers, profile photos, collaborator logos, Christmas pictures |
| `images/reports/` | Sample report page images, made by the script |
| `videos/` | Hero, lab, testimonial and sample collection videos |

## How prices reach the page

```mermaid
flowchart TD
  P["lib/products.ts<br/>normal prices"] --> C{"Promo running?<br/>checked in the visitor's browser"}
  R["lib/promo.ts<br/>promo prices and dates"] --> C
  C -->|Yes| A["Normal price crossed out<br/>promo price and Save RM"]
  C -->|No| B["Normal price only"]
  A --> S["Pricing cards, test pages,<br/>landing page, popup"]
  B --> S
```

These are calculated for you, so never type them:

- "Save RM..."
- "From RM..."
- The "50%" on the price switch, popup cards and landing page. It is the **biggest** discount in the promo, so it is written as "Up to 50%".

## How a promo works

`lib/promo.ts` is the control file. Two checks happen:

1. **When you build:** if the promo has already ended, it is left out of the site.
2. **When someone visits:** a small script compares the time with `start` and `end`, and adds the class `promo-on` to the page if the promo is running.

So you can upload **before** a promo starts, and it ends by itself with no upload. It uses the clock on the visitor's device.

Two CSS classes do the showing and hiding:

| Class | Shows |
|---|---|
| `promo-only` | Only while the promo runs |
| `promo-off` | Only when there is no promo |

`theme: "christmas"` adds the red bar, Christmas popup, snow, Santa and Christmas landing page. Without it, the promo uses the normal gold look. When the promo ends, `/landing/` returns to the normal design (`components/landing/Landing.tsx`).

The popup opens 2.5 seconds after the page loads, once per visit. It never opens on sample reports or legal pages.

## How an order works

```mermaid
sequenceDiagram
  participant C as Customer
  participant S as Shop website
  participant W as WhatsApp
  participant M as MGRC team
  C->>S: Chooses a test and package
  C->>S: Clicks Order
  S->>W: Opens wa.me link with a ready-typed message
  C->>W: Presses send
  W->>M: Message arrives
  M->>C: Confirms price, payment and kit delivery
```

The link is made by `whatsappLink()` in `lib/site.ts`. **The website does not save orders.** If the customer never presses send, MGRC receives nothing.

The chat on the homepage and behind the round chat button is an **example**, not a live chat. Its buttons open the real WhatsApp.

## Sample report viewer

1. The original PDFs stay on the PC in `report-sources/`, which Git ignores.
2. `scripts/build-report-pages.py` turns each page into an image in `public/images/reports/`.
3. `components/ReportViewer.tsx` shows the images and blocks right-click, saving and printing.

This stops casual copying only. **Nobody can block screenshots on a website**, so only publish pages that are fine for the public to see.

## Styling and animation

- **Colours** are at the top of `app/globals.css`. Main gold is `#f2a93b`, dark background is `#1a1816`. Used as `bg-gold`, `text-ink`, `bg-night`.
- **Most styling** is Tailwind classes inside the components. Bigger designs have named blocks in `globals.css`.
- **Phone layout** uses `max-sm:` classes (screens under 640px).
- **Fonts** are stored in `app/fonts/` with their licences: General Sans, and Great Vibes for Christmas lettering.
- **Animations** switch off for visitors who turn on "reduce motion". If the animation script fails to start within 4 seconds, everything is shown normally.

CSS prefixes, to find things quickly:

| Prefix | Belongs to |
|---|---|
| `pr-` | Pricing cards |
| `pd-` | Test pages |
| `mw-` | More ways to order |
| `lp-` | Normal landing page |
| `xl-` | Christmas landing page |
| `xp-` | Christmas popup |
| `xm-` | Snow, Santa, countdown |
| `pb-` | Normal promo popup |
| `nf-` | 404 page |

## Outside services

| Service | Used for | If it is down |
|---|---|---|
| cPanel hosting | Serves the site | The site is down. Contact the hosting vendor |
| WhatsApp (`wa.me`) | Orders and questions | Order buttons don't work |
| Google Maps | Map in the footer | Only the map is missing. No API key is used |
| GitHub | Code backup and history | The site is not affected |

There are no environment variables, API keys or `.env` files in this project.

## Security and privacy

- No database, login or form, so the site stores **no customer data**. Names, addresses and payments are handled outside the website.
- The browser remembers only small things for one visit, such as "popup already closed".
- There is no analytics or tracking code in this project.
- Never commit passwords, keys, customer data or original report PDFs.
- Old commits stay readable. **Deleting a file does not remove it from Git history**, and early commits contain old sample report PDFs. This is one reason to keep the repo private.

## Known limits

- Someone must build and upload for every change.
- The site cannot tell you how many orders or visitors it gets.
- English only, apart from the Chinese brochures and reports and the video subtitles.
- Adding online payment, a cart or order tracking needs a server or an outside service. That is a new project, not a small change.
