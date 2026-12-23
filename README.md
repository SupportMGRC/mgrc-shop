# MGRC Shop

The online shop of Malaysian Genomics Resource Centre Berhad (MGRC). It shows our genetic tests (ORIGENE®, LittleGENEius, Dtect® PGx) and customers order through **WhatsApp**. There is no cart, no online payment and no customer login.

| | |
|---|---|
| **Live site** | https://shop.mgrc.com.my |
| **Landing page** (for ads and blasts) | https://shop.mgrc.com.my/landing/ |
| **Main company site** (separate WordPress site) | https://www.mgrc.com.my, its "Shop" menu tab links here |
| **Looked after by** | Software Engineering & System Support, MGRC |
| **Content comes from** | Genomics department |

---

## Forgot everything? Start here

1. This is a **Next.js** website. You edit code on your PC, run one command, and it becomes a folder of plain HTML files.
2. That folder (`out`) is **uploaded by hand to cPanel**. Pushing to GitHub does **not** update the website.
3. Almost all text and prices are in the **`lib/`** folder. You rarely need to touch anything else.
4. There is **no database, no admin page and no server code**. To change the site: edit, build, upload.

| I want to... | Read |
|---|---|
| Run the site on my PC | [Quick start](#quick-start) below |
| Change a price, run a promo, edit FAQ, videos or reports | [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) |
| Put my changes on the live site | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Set up a new PC, undo a bad upload, fix an error | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Find where the logins are kept | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#where-to-find-the-logins) |
| Understand how the site is built | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |

---

## Quick start

You need [Node.js](https://nodejs.org) **20.9 or newer** and [Git](https://git-scm.com).

```bash
git clone REPO-ADDRESS   # on GitHub: green "Code" button → HTTPS → copy
cd mgrc-shop
git checkout your-branch # your working branch, see the hint below
npm install              # first time only, or after package.json changes
npm run dev              # then open http://localhost:3000
```

**Hint:** `your-branch` is the branch that is not `main`. Run `git branch -a` to see its name. It is usually named after the developer.

The page refreshes by itself when you save a file. Press `Ctrl + C` in the terminal to stop.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site on your PC while you edit |
| `npm run build` | Checks the code and creates the `out` folder to upload |
| `npm run lint` | Looks for code mistakes |

`npm run start` does not work with this project, because the site is exported as plain files. Use `npm run dev`.

---

## What it is built with

| Tool | Version | What it is for |
|---|---|---|
| [Next.js](https://nextjs.org/docs) | 16 | The framework. Turns the code into web pages |
| [React](https://react.dev) | 19 | The building blocks (components) of each page |
| [TypeScript](https://www.typescriptlang.org) | 5 | JavaScript that catches typing mistakes before upload |
| [Tailwind CSS](https://tailwindcss.com/docs) | 4 | Styling, written as class names in the components |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |
| Python (optional) | 3 | One script that turns sample report PDFs into images |

Exact versions are in `package.json` and `package-lock.json`.

---

## Folders

```
mgrc-shop/
├── lib/           ← TEXT AND PRICES. Edit here most of the time
├── app/           ← the pages (each folder = one web address) and the CSS
├── components/    ← the parts that pages are made of
├── public/        ← images, videos, brochures
├── scripts/       ← sample report PDF → images
├── docs/          ← the guides linked above
│
├── out/           ← created by "npm run build". This is what you upload (not in Git)
├── node_modules/  ← created by "npm install" (not in Git)
└── report-sources/← original sample report PDFs, on the PC only (not in Git)
```

---

## Rules to remember

- **Never put passwords, keys or customer data in this repo**, including in these docs.
- **Never commit the original sample report PDFs.** Only their page images are published.
- **Keep the repo private if you can.** Check in GitHub: Settings → General → Danger Zone.
- **Check on your PC first** (`npm run dev`), then upload to live. There is no preview site.
- **Wording about tests, health, terms and refunds** must come from Genomics. Don't rewrite it.

`AGENTS.md` and `CLAUDE.md` are notes for AI coding tools. Next.js adds to `AGENTS.md` by itself, so leave them there.
