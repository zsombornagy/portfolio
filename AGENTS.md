# AGENTS.md

See README.md for the architecture, local preview and deployment.

## Editing
- `index.html` is generated. Edit `portfolio.yml` or `templates/index.html.erb`,
  run `ruby scripts/build.rb`, and commit the regenerated page with the change.
- Site copy and settings belong in `portfolio.yml`.
- The page must keep working when `index.html` is opened directly from disk.
  Browser scripts are plain deferred scripts, not ES modules.

## Checking changes
- There is no test suite. Check visual and interaction changes in a browser
  at desktop and phone widths.
- Safari and iPhone matter, including older Safari. Say if you couldn't test there.
- Respect `prefers-reduced-motion` when adding animation.

## Git
- Make small commits, one change each.
- Pushing `main` deploys the live site. Don't push unless asked.
