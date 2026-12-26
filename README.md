# Fasih Ud Din - Portfolio

A responsive static portfolio built with HTML, CSS, and vanilla JavaScript.

## Run locally

The shared header and footer are loaded with `fetch()`, so serve this directory
over HTTP rather than opening the pages as `file://` URLs. For example, use the
VS Code Live Server extension and open `index.html`.

Build the Tailwind output when changing the CSS build inputs:

```sh
npm install
npm run build
```

## Shared site components

All pages use the same component placeholders and load the shared fragments:

- `components/header.html` — shared header shell
- `components/footer.html` — shared footer shell and sitemap/social containers
- `JS/site-config.js` — website metadata, navigation, page hierarchy, social URLs,
  and copyright settings
- `JS/components.js` — loads the fragments and renders their configured content

Update `JS/site-config.js` to change navigation, add pages to the sitemap, or
edit social URLs. The sitemap hierarchy is based on the current site: **Work**
contains the **Paws Envy** case study, with **About** and **Contact** at the top
level.

The component loader derives the site root from its own script URL. When adding
a page in a nested directory, point its CSS, asset, and JavaScript references at
the corresponding parent paths; the shared component links themselves resolve
from the loader's location and continue to work under a deployment subdirectory.

## Project structure

```text
.
├── index.html
├── about.html
├── contact.html
├── paws-envy.html
├── components/
│   ├── header.html
│   └── footer.html
├── CSS/
│   ├── input.css
│   └── style.css
├── JS/
│   ├── components.js
│   ├── site-config.js
│   ├── marquee.js
│   └── forms.js
└── assets/
```
