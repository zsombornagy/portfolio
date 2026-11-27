# Portfolio

Edit [portfolio.yml](portfolio.yml) for page copy, contact links, jobs, project galleries, and island settings. List entries appear in file order. Each project’s type creates a filter, and its first image is the cover. To add a project, copy an entry and edit its name, description, images, and link. Include a landmark to place it on the island.

After editing, run this command from the repository root with Ruby installed.

```sh
ruby scripts/build.rb
```

Open or refresh `index.html` to preview. Commit the regenerated `index.html` alongside `portfolio.yml` and publish the static site as usual. The generator uses Ruby’s standard library. Layout changes belong in `templates/index.html.erb` and `styles/`.
