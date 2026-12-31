![on-push](../../actions/workflows/on-push.yaml/badge.svg)
![on-pull-request](../../actions/workflows/on-pull-request.yaml/badge.svg)
![on-schedule](../../actions/workflows/on-schedule.yaml/badge.svg)

# Ambient Intelligence Lab

Visit **[ambient-intelligence-lab-umich-eecs.github.io/ami_lab_website](https://ambient-intelligence-lab-umich-eecs.github.io/ami_lab_website)**

## Local preview

Run `bundle install` once, then start Jekyll with the GitHub Pages base path.

```bash
bundle exec jekyll serve --config _config.yaml,_config.local.yaml
```

Open [the local site](http://127.0.0.1:4000/ami_lab_website/). Restart Jekyll after changing a configuration file.

## Updating the site

- **People** — Each file in `_members/` generates a profile and a Team entry. Keep the filename when updating a name or photo so existing URLs keep working. The homepage lists all members with `role: phd` and the undergraduates named in `featured_undergraduates` in `index.md`, in the specified order. Use filename stems such as `Zuchen-Li`.
- **News** — Add a unique `id`, date, and title in `_data/news.yaml`. The five latest stories appear on the homepage. All stories appear in News and the Atom feed. For press coverage, set `coverage` to a project ID and list the outlets under `links`.
- **Research** — Edit `_data/directions.yaml` and `_data/highlights.yaml`. Set `featured: true` for homepage demos. Match the project ID to `assets/demos/<id>.jpg` and `assets/demos/<id>.mp4`. Use a silent video, a poster with the same aspect ratio and a short visual description in `alt`. The `image` field connects each project to its original citation.
- **Publications** — The citation workflow merges works from `_data/orcid.yaml` with the overrides in `_data/sources.yaml` and generates `_data/citations.yaml`. Give each paper and demo its own `id: doi:…`, even when titles match. Use `type: demo` for demos with no identifying title prefix. Set `demo_of` in `_data/paper_info.yaml` to the original paper’s HTML ID to share constellation connections while keeping the two entries independently selectable.
- **Publication display** — Timeline labels, directions and supplementary links for papers outside the gallery go in `_data/paper_info.yaml`, keyed by lowercase DOI. Topic labels and filters live in `_data/publication_tags.yaml` and `_data/filters.yaml`. Use `/projects/?type=demo` to link to demos, optionally adding `&year=2026` to limit the results to a year.
- **Design** — Edit the SCSS partials in `_styles/lab/` and the scripts in `assets/`. Use Jekyll’s `relative_url` for local paths so links also work in pull request previews.

The project videos and several portraits and thumbnails come from [Ke Sun’s personal site](https://samsonsjarkal.github.io/KeSun/). The site builds on [Lab Website Template](https://greene-lab.gitbook.io/lab-website-template-docs).

## Checking the build

Build into a temporary directory, then check links, scripts, images, and section anchors.

```bash
preview_dir=$(mktemp -d)
JEKYLL_ENV=production bundle exec jekyll build --config _config.yaml,_config.local.yaml --destination "$preview_dir/ami_lab_website"
bundle exec htmlproofer --disable-external --no-enforce-https --root-dir "$preview_dir" "$preview_dir/ami_lab_website"
```
