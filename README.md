# Tanvi Dudhat: portfolio

Live site: https://tanvidudhat.github.io/

My portfolio, built with plain HTML, CSS and JavaScript. There is no build step and there are no libraries.

## Features

- A star field that reacts to the cursor, with fewer stars on phones and a still version for reduced motion
- A results explorer for my invoice extraction project, where 1,000 stars stand for 1,000 test invoices
- A simplified illustration of AI provider failover
- An illustrative example of noisy invoice text becoming JSON
- Skills that can be filtered by group

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html`: all the content
- `css/style.css`: styles
- `js/galaxy.js`: star fields
- `js/main.js`: menu, scroll reveals and interactive parts
- `assets/`: photo, fonts, resume, icons and the pipeline diagram

The pipeline diagram was drawn with [Archify](https://github.com/tt-a1i/archify) (Apache License 2.0). The fonts are Bricolage Grotesque and Atkinson Hyperlegible, both under the SIL Open Font License.
