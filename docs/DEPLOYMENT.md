# Deployment

How to get your changes onto the website, and what to do when something goes wrong.

- [In short](#in-short)
- [Git branches](#git-branches)
- [Daily work](#daily-work)
- [Upload to testshop](#upload-to-testshop)
- [Go live](#go-live)
- [Undo a bad upload](#undo-a-bad-upload)
- [Set up a new PC](#set-up-a-new-pc)
- [The .htaccess file](#the-htaccess-file)
- [Where to find the logins](#where-to-find-the-logins)
- [Common problems](#common-problems)
- [Update Next.js and other packages](#update-nextjs-and-other-packages)

## In short

**edit → `npm run dev` → commit and push → `npm run build` → upload `out` to testshop → check → merge to `main` → build again → upload to live**

> Pushing to GitHub does **not** update the website. You must upload the `out` folder.

| Site | Folder in cPanel | Branch |
|---|---|---|
| https://testshop.mgrc.com.my (preview) | `public_html/testshop.mgrc.com.my` | `Noor` |
| https://shop.mgrc.com.my (live) | `public_html/shop.mgrc.com.my` | `main` |

## Git branches

| Branch | For |
|---|---|
| `Noor` | Daily work |
| `main` | Approved code, the same as the live site |

## Daily work

Open a terminal in the project folder:

```bash
git checkout Noor
git pull
npm run dev                # check at http://localhost:3000
```

When you are happy with it:

```bash
git add .
git commit -m "Say what changed"
git push
```

## Upload to testshop

**1. Build**

```bash
npm run build
```

It must finish without errors. This creates a new `out` folder.

**2. Zip the contents of `out`**

Open the `out` folder, select everything **inside** it, and zip that. Don't zip the `out` folder itself. Save the zip somewhere else, such as the Desktop.

**3. Clear the old files**

In cPanel → File Manager, open the site's **own** folder: `public_html/testshop.mgrc.com.my` (or `public_html/shop.mgrc.com.my` for live).

> **Check the folder name before you delete.** Never clear `public_html` itself. Other sites are inside it.

First turn on **Settings → Show Hidden Files**, so you can see the names that start with a dot.

**KEEP these 5** (if you don't see one of them, that is fine):

| Keep | Why |
|---|---|
| `.htaccess` | HTTPS, 404 page and other server rules |
| `.well-known` | SSL certificate |
| `cgi-bin` | Made by cPanel |
| `.user.ini` | PHP settings made by cPanel |
| `php.ini` | PHP settings made by cPanel |

**DELETE everything else.** It all comes back from the zip:

- Folders: `_next`, `_not-found`, `404`, `brochures`, `disclaimer`, `faq`, `how-it-works`, `images`, `landing`, `products`, `refund-policy`, `sample-reports`, `terms`, `videos`
- Files: `index.html`, `index.txt`, `404.html`, `favicon.ico`, `icon.png`, `apple-icon.png`, and all files starting with `__next`
- Any old zip, such as `out.zip`

Tip: click the first row, Shift + click the last row, then Ctrl + click the 5 to keep.

Why delete first? Each build gives the files in `_next` new names. If you only extract on top, old files pile up.

**4. Upload and extract**

Upload the zip → Extract → delete the zip.

After extracting, `index.html` must be directly inside the site folder. If you see an `out` folder instead, open it, move everything inside it up one level, then delete the empty `out` folder.

**5. Check**

Press `Ctrl + Shift + R` to skip the browser's saved copy, then check:

- [ ] Homepage opens and the video plays
- [ ] The page you changed is correct
- [ ] Prices are correct on `/products/`, each test page and `/landing/`
- [ ] An Order button opens WhatsApp with the right message
- [ ] It looks fine on a phone
- [ ] A wrong address, such as `/abc/`, shows our 404 page

## Go live

Only after testshop is checked and approved.

```bash
git checkout main
git pull
git merge Noor
git push
npm run build
```

Upload `out` to `public_html/shop.mgrc.com.my`, using the same steps as testshop. **Keep a copy of the zip**, named with the date, e.g. `shop-2026-12-23.zip`. It is your fastest way back.

Then return to your working branch:

```bash
git checkout Noor
git merge main
git push
```

## Undo a bad upload

**Fastest:** upload the last good zip again.

**No zip?** Build the old version from Git:

```bash
git log --oneline          # find the last good version, copy its code, e.g. 0f3d613
git checkout 0f3d613
npm install
npm run build              # upload this out folder
git checkout Noor          # go back to your work
npm install
```

This fixes the website only. The mistake is still in the code, so fix it on `Noor` before the next upload.

## Set up a new PC

1. Install [Node.js](https://nodejs.org) (LTS, 20.9 or newer), [Git](https://git-scm.com) and [VS Code](https://code.visualstudio.com).
2. Run:

```bash
git clone https://github.com/SupportMGRC/mgrc-shop.git
cd mgrc-shop
git config user.name "Your Name"
git config user.email "your-github-email"
git checkout Noor
npm install
npm run dev
```

3. Copy `report-sources` from the old PC or a backup. It holds the original sample report PDFs and is **not in Git**.

Keep only one working copy of the project, so you never edit the wrong one.

## The .htaccess file

This file is on the server, **not in this repo**, so the build never replaces it. The two sites have almost the same rules:

| Rule | testshop | live |
|---|---|---|
| Force HTTPS | Yes | Yes |
| Show our 404 page | Yes | Yes |
| Hide folder listings | Yes | Yes |
| Tell Google not to list the site (`noindex`) | **Yes** | **No** |

> Never copy testshop's `.htaccess` to live. It would remove the shop from Google.

If it is ever deleted, first ask the hosting vendor to restore it from backup. If they can't, this example has the same rules:

```apache
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes

RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# TESTSHOP ONLY. Never add this on live
# <IfModule mod_headers.c>
#   Header set X-Robots-Tag "noindex, nofollow"
# </IfModule>
```

## Where to find the logins

**No password is ever written in this repo.** This table only says where to look. Fill in the last column with a **place** (for example "IT password manager"), never the password.

| Login | Needed for | If you can't get in | Kept in |
|---|---|---|---|
| GitHub, `SupportMGRC` | Code, repo settings, giving access | Use "Forgot password" with the company account's email | _fill in_ |
| Your own GitHub account | Pushing code | An admin of `SupportMGRC` can add you under Settings → Collaborators | Your own |
| cPanel | Uploading the site | Ask the hosting vendor | _fill in_ |
| WordPress admin of www.mgrc.com.my | The "Shop" menu tab (Appearance → Menus) | Ask IT | _fill in_ |
| Domain and DNS of `mgrc.com.my` | Only if the address or hosting changes | Ask IT or the hosting vendor | _fill in_ |
| WhatsApp business number | Replying to orders | Ask Genomics | _fill in_ |

## Common problems

| Problem | Fix |
|---|---|
| I uploaded but still see the old site | `Ctrl + Shift + R`, or open a private window. Check you used the right cPanel folder |
| Site has no design, only plain text | The `_next` folder is missing. Zip the **contents** of `out` and upload again |
| Site shows a list of files, or 403 | There is an extra `out` folder inside. Move its contents up one level |
| Homepage works but other pages show 404 | Upload was not complete. Extract the zip again |
| PowerShell: "running scripts is disabled" | Run once: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`. Or type `npm.cmd run dev` |
| `next` is not recognized | Run `npm install` |
| Port 3000 is in use | Another copy is running. Close it, or use the address shown in the terminal |
| Build fails | Read the first error. It names the file and line, often a missing comma or quote in `lib/` |
| Strange errors after an update | Delete `node_modules` and `.next`, then run `npm install` |
| Promo doesn't show | Check `start` and `end` in `lib/promo.ts`, then build and upload again |
| Popup doesn't open | It shows once per visit. Open a new tab or a private window |
| Everyone sees a "Not secure" warning | The SSL certificate has expired. In cPanel, open SSL/TLS Status → Run AutoSSL, or ask the vendor |

## Update Next.js and other packages

Not needed often. Do it for a security warning, or about twice a year.

```bash
npm outdated               # see what is old
npm update                 # small, safe updates
npm run lint
npm run build
```

Check on testshop, then commit `package.json` and `package-lock.json`. `next`, `react` and `react-dom` are fixed to exact versions, so `npm update` skips them. Before moving to a new big version of Next.js, read its upgrade guide and do it separately from other work.
