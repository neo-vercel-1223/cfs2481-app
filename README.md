# cfs2481-app — public build inputs for the cfs2481 fixture

This repository is the **public** source and build input for the `cfs2481-victim`
project (a Vercel project owned by an unrelated team). Anyone can clone it and
run `node build.mjs` to reproduce the exact `.vercel/output` directory that was
uploaded with `vercel deploy --prebuilt`.

- `env.json` — the build-time environment values that `build.mjs` inlines into
  the server function bundle (`functions/api/env.func/index.js`).
- `build.mjs` — the deterministic build (no timestamps, no random values); it
  embeds `CFS2481_PUBLIC_APP a1` and `CFS2481_SITE_MARKER`.

Reproduce:

    node build.mjs
    find .vercel/output -type f -exec sha1sum {} +

`sha1sum` of every `.vercel/output` file is the content address (`uid`) Vercel
assigns to that deployment file.
