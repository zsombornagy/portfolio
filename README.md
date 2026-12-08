# Zsombor Nagy’s portfolio

I build native iOS apps and Unity games. I wanted my portfolio to feel like an old computer magazine you could pick up and play with. You can drag the printed project cards around the page, and the CRT on the cover has a little island running inside it.

**[Explore the portfolio at zsombor42.dev](https://zsombor42.dev/)**

[![Zsombor Nagy’s magazine-style portfolio cover, with an orange-striped masthead and a moonlit island on the CRT](docs/portfolio.webp)](https://zsombor42.dev/)

I built this site with OpenAI Codex. I brought the visual references, chose the interactions, and tried them in Safari and on my iPhone as we iterated. The cards are one example. They started as a grid of screenshots. Now you can grab a card by one corner, nudge its neighbor, and sometimes tear the photo from its caption. Each piece stays where you leave it.

## Run it locally

Open `index.html` in a browser to explore the portfolio and play the island game. The generated page is included in the repository.

To change the copy, contact links, experience, colors, or project covers, edit `portfolio.yml`. Selected Work uses `projects`. Add personal AI projects under `ai_experiments.projects`. Both sections show cards in file order. Each project has a cover image and alt text, and a Selected Work project can include a `landmark` to place it on the island. After editing, rebuild from the repository root and refresh the page. The generator uses Ruby’s standard library. [Portfolio content](portfolio.yml)

```sh
ruby scripts/build.rb
```

## Tests

With Ruby and Node.js 22 or later installed, run this from the repository root:

```sh
node --test
```

The tests cover the pirate chat Worker’s request validation, usage limits, and visitor verification. They check that sailing routes stay in the water, and verify that `index.html` matches its sources. They use local stand-ins for Cloudflare’s services and don’t run in a browser. [Tests](tests/)

## How it fits together

- The Ruby build renders the page from YAML and an ERB template. Shared styles cover the magazine layout, paper textures, and typography. [Build script](scripts/build.rb) · [Page template](templates/index.html.erb) · [Styles](styles/)
- Ruby builds the project cards as expandable HTML. JavaScript adds project dialogs with full-color covers, draggable cards, and a reset button. [Project scripts](scripts/projects/)
- The island runs on Canvas. The game draws the scene and project photos through a curved CRT effect and maps clicks and taps back to island coordinates. [Island scripts](scripts/island/)
- Pirate conversations run on Cloudflare Workers AI. The browser handles the chat dialog and reveals replies character by character. Visitors who prefer reduced motion see the full reply immediately. [Chat interface](scripts/chat/) · [Worker](worker/index.mjs)

## Deployment

Cloudflare Workers Builds runs `npx wrangler deploy` when a change lands on `main`. The build hook runs `ruby scripts/build.rb --dist` and publishes the generated HTML, scripts, styles, and assets from `dist/`. A YAML-only change is enough to update the live site. Leave the dashboard’s separate build command empty. [Wrangler configuration](wrangler.toml)

## Pirate chat setup

The local HTML preview opens a conversation and shows a greeting. To get model replies while developing, run `npx wrangler dev --remote` with an authenticated Cloudflare account that has Workers AI access.

Meet a pirate on the island or use **Talk to a pirate** on the cover. Type a message to trade insults, ask for island gossip, or hear a dubious tale. The pirates stay in the world of Mêlée Island.

Each message goes to `POST /api/pirate` on the same Worker with up to four previous exchanges. The `pirate_chat` section of `portfolio.yml` holds the greetings, model, instructions, reveal speed, and daily call limit. The deploy build writes the model configuration to `worker/pirate-config.json`, outside the public asset directory.

### Usage limits

Wrangler configures a rate limit of ten requests per minute per IP at each Cloudflare location. A shared Durable Object also reserves one call before each inference attempt, including attempts that fail. The site-wide allowance resets at midnight UTC. Set `pirate_chat.daily_calls` to adjust it or use zero to pause inference. Cloudflare meters Workers AI usage separately in neurons.

### Visitor verification

1. In the Cloudflare dashboard, create a **Managed** Turnstile widget and add the hostname that serves the site. This deployment uses `zsombor42.dev`.
2. Under **Workers & Pages → portfolio → Settings → Variables and Secrets**, set `TURNSTILE_SITE_KEY` as a text variable and `TURNSTILE_SECRET_KEY` as a secret.
3. Deploy with both settings. In a private browser window, send a message on the allowed hostname. The first message verifies the visitor. Follow-up messages use a signed, host-only HttpOnly cookie for 30 minutes.

Leaving both settings unset allows chat with the daily and per-IP limits. Setting only one disables model requests until setup is complete. A verification or budget service failure also stops the model call.
