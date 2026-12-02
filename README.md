# Portfolio

Edit [portfolio.yml](portfolio.yml) for page copy, contact links, jobs, project galleries, and island settings. List entries appear in file order. Each project’s first image is its cover. To add a project, copy an entry and edit its name, description, images, and link. Include a landmark to place it on the island.

After editing, run this command from the repository root with Ruby installed.

```sh
ruby scripts/build.rb
```

Open or refresh `index.html` to preview. The generator uses Ruby’s standard library. Layout changes belong in `templates/index.html.erb` and `styles/`.

Edit the magazine’s paper, ink, and accent colors under `theme` in `portfolio.yml`.

The browser code is grouped under `scripts/projects/` (grid, galleries, dragging, and project dialog), `scripts/island/` (map and CRT), and `scripts/chat/` (conversation and visitor verification). Each feature has a matching stylesheet in `styles/`. Shared page layout and dialog styles live in `styles/site.css`. The template loads the scripts in dependency order so the local file preview works.

Cloudflare Workers Builds runs `npx wrangler deploy` for pushes to `main`. The build hook in `wrangler.toml` runs `ruby scripts/build.rb --dist` and publishes the freshly generated HTML, browser scripts, styles, and assets from `dist/`. A content-only change to `portfolio.yml` is enough to update the deployed site. Keep the Cloudflare dashboard’s separate build command empty.

Click a pirate on the map to walk over and start a conversation. The pirate waits on the path. The **Talk to a pirate** button beneath the island opens a chat immediately. Each encounter picks a greeting at random from `pirate_chat.greetings`. Sending a message calls `POST /api/pirate` on the same Cloudflare Worker. The Worker uses its Workers AI binding and includes up to four previous exchanges. Replies appear character by character at the pace set by `pirate_chat.character_ms`. Reduced motion shows the full reply immediately.

Edit the dialogue instructions, model, greetings, and interface copy under `pirate_chat` in `portfolio.yml`. The deploy build generates the model configuration in `worker/pirate-config.json`, outside the public assets. Wrangler configures Workers AI and a rate limiter of ten messages per minute per IP at each Cloudflare location. Inference counts toward the account’s Workers AI usage.

For live local chat, run `npx wrangler dev --remote` with an authenticated Cloudflare account that has Workers AI access. Opening the HTML file directly previews the card and greeting.

### Pirate chat limits and visitor verification

The Worker reserves one call in a shared Durable Object before contacting the model. Set `pirate_chat.daily_calls` in `portfolio.yml` to adjust the site-wide limit (initially 100 per UTC day). Zero pauses inference. Failed model attempts count toward the limit. Cloudflare measures account usage in neurons, so this call limit is separate from the account’s free allowance.

To enable Turnstile on the live chat:

1. In the Cloudflare dashboard, open **Turnstile → Add widget**, choose **Managed**, and add `zsombor42.dev` as an allowed hostname.
2. Under **Workers & Pages → portfolio → Settings → Variables and Secrets**, add `TURNSTILE_SITE_KEY` as a text variable and `TURNSTILE_SECRET_KEY` as a **secret**. Use the keys from that widget. Keep the secret in Cloudflare.
3. Deploy the Worker with both settings. Open a private browser window and send a pirate message on `zsombor42.dev`. The first message verifies the visitor. Follow-up messages use a host-only, signed HttpOnly cookie for 30 minutes.

With both settings absent, the daily and per-IP limits still apply. With only one setting, the Worker declines model requests until setup is complete. A Turnstile or budget service failure also stops the model call. To test Turnstile on another hostname, add that hostname to the widget.
