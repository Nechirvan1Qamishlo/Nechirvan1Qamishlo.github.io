# nechirvanothman.me

Personal academic website of **Nechirvan A. Othman**, PhD researcher in Business Economics and Management, University of Sopron.

Live at [nechirvanothman.me](https://nechirvanothman.me). Hosted on GitHub Pages, which rebuilds the site with Jekyll after every commit to `main`.

**Adding content? Read [CONTENT-GUIDE.md](CONTENT-GUIDE.md) (Arabic).** One Markdown file per item; no HTML editing.

## Where things live

```
_research/      one file per paper            → /research/…
_courses/       one file per course           → /courses/…
_articles/      one file per article          → /articles/…
_opinions/      one file per opinion piece    → /opinions/…
_templates/     copy-paste starting points for the four folders above

_data/profile.yml    bio, education, languages, experience, dissertation, themes
_data/sections.yml   names and one-line descriptions of the four shelves
_data/labels.yml     words on badges and filters
_data/ui.yml         article interface words per language (English, Arabic)

files/papers/        paper PDFs (same name as the file in _research/)
files/courses/       course materials, one folder per course

index.html, research.html, courses.html, articles.html, opinions.html,
about.html, contact.html      the pages themselves
_layouts/, _includes/         page templates
assets/css/main.css           the whole design (colours and type are set at the top)
assets/js/site.js             search, filters, dark mode, copy buttons, forms
_config.yml                   site settings
```

## What the site does by itself

- Lists every item on its shelf page, newest first, with filters by type and language.
- Shows items marked `stub: true` under "In preparation" until they are written.
- Shows a PDF button when a matching file exists in `files/papers/`, and lists course materials found in `files/courses/<course>/`.
- Generates APA and BibTeX citations, Google Scholar tags, the RSS feed, the sitemap and the search index.
- Switches an item written with `lang: ar` to right-to-left with an Arabic typeface.

## Forms

The contact form and the "notify me" form post to [Formspree](https://formspree.io) (form id in `_config.yml`). Messages arrive by email; nothing is stored on the site.

## Previewing changes

- **In the browser:** open the repository in GitHub Codespaces. The preview starts by itself on port 4000.
- **On a computer with Ruby:** `bundle install`, then `bundle exec jekyll serve`.
- Every pull request is built by the "Build check" workflow, exactly as GitHub Pages would build it.

## Fonts

Literata and IBM Plex Sans (with IBM Plex Sans Arabic) are served from `assets/fonts/` under the SIL Open Font License; the licence texts sit next to the files.
