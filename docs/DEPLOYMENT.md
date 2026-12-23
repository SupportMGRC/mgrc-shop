# Deployment

How to get your changes onto the website, and what to do when something goes wrong.

- [In short](#in-short)
- [Git branches](#git-branches)
- [Daily work](#daily-work)
- [Merge to main](#merge-to-main)
- [Upload to the live site](#upload-to-the-live-site)
- [Undo a bad upload](#undo-a-bad-upload)
- [Set up a new PC](#set-up-a-new-pc)
- [The .htaccess file](#the-htaccess-file)
- [Where to find the logins](#where-to-find-the-logins)
- [Common problems](#common-problems)
- [Update Next.js and other packages](#update-nextjs-and-other-packages)

## In short

**edit → `npm run dev` → check → commit and push → merge to `main` → `npm run build` → upload `out` to cPanel → check the live site**

> Pushing to GitHub does **not** update the website. You must upload the `out` folder.

| | |
|---|---|
| Live site | https://shop.mgrc.com.my |
| Folder in cPanel | The folder with the same name as the website address |
| Branch to build from | `main` |

There is **no preview site**, so check everything on your PC before you upload.

**Hints, if you forgot:**

| What | How to find it |
|---|---|
| `your-branch` | Run `git branch -a`. It is the one that is not `main`, usually named after the developer |
| Site folder | cPanel → Domains, "Document Root" column. It shows the exact folder of the site |

In the commands below, replace `your-branch` with the real branch name.

## Git branches

| Branch | For |
|---|---|
| `your-branch` | Daily work. One branch for each developer |
| `main` | Approved code, the same as the live site |

## Daily work

Open a terminal in the project folder:

```bash
git checkout your-branch
git pull
npm run dev                # check at http://localhost:3000
```

When you are happy with it:

```bash
git add .
git commit -m "Say what changed"
git push
```

## Merge to main

Only after you have checked everything on your PC and the change is approved.

```bash
git checkout main
git pull
git merge your-branch
git push
```

Stay on `main` for the build and upload below.

## Upload to the live site

Make sure you are on `main` (run `git branch`, the one with `*`).

**1. Build**

```bash
npm run build
```

It must finish without errors. This creates a new `out` folder.

**2. Zip the contents of `out`**

Open the `out` folder, select everything **inside** it, and zip that. Don't zip the `out` folder itself. Save the zip somewhere else, such as the Desktop.

**3. Clear the old files**

In cPanel → File Manager, open the site's **own** folder. It has the same name as the website address.

> **Check the folder name before you delete.** Never clear the main folder that holds all the sites.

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

**6. Finish**

Keep a copy of the zip, named with the date, e.g. `shop-2026-12-23.zip`. It is your fastest way back if something goes wrong.

Then return to your working branch:

```bash
git checkout your-branch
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
git checkout your-branch   # go back to your work
npm install
```

This fixes the website only. The mistake is still in the code, so fix it on your branch before the next upload.

## Set up a new PC

1. Install [Node.js](https://nodejs.org) (LTS, 20.9 or newer), [Git](https://git-scm.com) and [VS Code](https://code.visualstudio.com).
2. Run:

```bash
git clone REPO-ADDRESS     # on GitHub: green "Code" button → HTTPS → copy
cd mgrc-shop
git config user.name "Your Name"
git config user.email "your-github-email"
git checkout your-branch
npm install
npm run dev
```

3. Copy `report-sources` from the old PC or a backup. It holds the original sample report PDFs and is **not in Git**.

Keep only one working copy of the project, so you never edit the wrong one.

## The .htaccess file

This file is on the server, **not in this repo**, so the build never replaces it. Its rules:

- Force HTTPS
- Show our 404 page
- Hide folder listings

> Never add a `noindex` rule here. It would remove the shop from Google.

If it is ever deleted, first ask the hosting vendor to restore it from backup. If they can't, this example has the same rules:

```apache
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes

RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

## Where to find the logins

**No password is ever written in this repo.** This table only gives hints on where to look or who to ask.

| Login | Needed for | Hint |
|---|---|---|
| Company GitHub account | Code, repo settings, giving access | Use "Forgot password" with the company account's email |
| Your own GitHub account | Pushing code | An admin of the company GitHub account can add you under Settings → Collaborators |
| cPanel | Uploading the site | Ask the hosting vendor |
| WordPress admin of www.mgrc.com.my | The "Shop" menu tab (Appearance → Menus) | Ask IT |
| Domain and DNS of `mgrc.com.my` | Only if the address or hosting changes | Ask IT or the hosting vendor |
| WhatsApp business number | Replying to orders | Ask Genomics |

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

Check with `npm run dev`, then commit `package.json` and `package-lock.json`. `next`, `react` and `react-dom` are fixed to exact versions, so `npm update` skips them. Before moving to a new big version of Next.js, read its upgrade guide and do it separately from other work.
