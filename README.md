# Amar Akram website

Live at https://amarakram.com on Cloudflare Pages. Every change saved to `main` is published automatically.

## Write a blog post

Add a `.md` file to `posts/`, or use the form at https://app.pagescms.org.

## Booking and payment links

Paste them into `LINKS` at the top of `app.js`.

## How it works

- `node build.mjs` builds the site into `dist/`
- `worker/` receives the contact form and emails it
