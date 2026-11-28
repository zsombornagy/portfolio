# Portfolio

Edit [portfolio.yml](portfolio.yml) for page copy, contact links, jobs, project galleries, and island settings. List entries appear in file order. Each project’s first image is its cover. To add a project, copy an entry and edit its name, description, images, and link. Include a landmark to place it on the island.

After editing, run this command from the repository root with Ruby installed.

```sh
ruby scripts/build.rb
```

Open or refresh `index.html` to preview. The generator uses Ruby’s standard library. Layout changes belong in `templates/index.html.erb` and `styles/`.

Edit the magazine’s paper, ink, and accent colors under `theme` in `portfolio.yml`.

Cloudflare Workers Builds runs `npx wrangler deploy` for pushes to `main`. The build hook in `wrangler.toml` runs `ruby scripts/build.rb --dist` and publishes the freshly generated HTML, browser scripts, styles, and assets from `dist/`. A content-only change to `portfolio.yml` is enough to update the deployed site. Keep the Cloudflare dashboard’s separate build command empty.

The **Talk to a pirate** button beneath the island and the wandering pirates on its paths open a chat card. Each encounter picks a greeting at random from the shared list in `pirate_chat.greetings`. Sending a message calls `POST /api/pirate` on the same Cloudflare Worker. The Worker uses its Workers AI binding and includes up to four previous exchanges.

Edit the dialogue instructions, model, greetings, and interface copy under `pirate_chat` in `portfolio.yml`. The deploy build generates the model configuration in `worker/pirate-config.json`, outside the public assets. Wrangler configures Workers AI and a rate limiter of ten messages per minute per IP at each Cloudflare location. Inference counts toward the account’s Workers AI usage.

For live local chat, run `npx wrangler dev --remote` with an authenticated Cloudflare account that has Workers AI access. Opening the HTML file directly previews the card and greeting.
