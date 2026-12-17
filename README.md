# giuliogori-research.com

Static research site (Jekyll / GitHub Pages), custom CSS, no framework.

## Where to edit
| What | File |
|---|---|
| Name, role line, CV link, banner, address | `_data/site.yml` |
| Research interests paragraphs (home) | `_data/interests.yml` |
| Education, positions, fellowships, supervision | `_data/cv.yml` |
| Research cards and filter chips | `_data/research.yml`, `_data/research_filters.yml` |
| About text | `html/about.html` |
| Colours, fonts, spacing | tokens at the top of `assets/css/main.css` |

Images go in `images/` (use compressed `.webp`).

## Preview locally
`bundle exec jekyll serve` (or any Jekyll 3.9+) and open http://127.0.0.1:4000
