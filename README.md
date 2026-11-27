# Portfolio

Edit [portfolio.yml](portfolio.yml) for page copy, contact links, jobs, project galleries, and island settings. List entries appear in file order. Each project’s type creates a filter, and its first image is the cover. To add a project, copy an entry and edit its name, description, images, and link. Include a landmark to place it on the island.

After editing, run this command from the repository root with Ruby installed.

```sh
ruby scripts/build.rb
```

Open or refresh `index.html` to preview. The generator uses Ruby’s standard library. Layout changes belong in `templates/index.html.erb` and `styles/`.

Visitors can switch between Modern, ’80s print, and ’90s web in the header. The browser remembers their choice. Edit `theme.default`, the style labels, and their palettes in `portfolio.yml`. The era-specific typography and treatments are in `styles/designs.css`.

Cloudflare Workers Builds runs `npx wrangler deploy` for pushes to `main`. The build hook in `wrangler.toml` runs `ruby scripts/build.rb --dist` and publishes the freshly generated HTML, browser scripts, styles, and assets from `dist/`. A content-only change to `portfolio.yml` is enough to update the deployed site. Keep the Cloudflare dashboard’s separate build command empty.
