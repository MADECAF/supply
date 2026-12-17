# MADECAF: Discover Madagascar, One bean at a time

Static website for MADECAF, an academic B2B project connecting Malagasy Robusta green coffee producers with
coffee roasters and coffee businesses in Malaysia.

The site is plain HTML, CSS and JavaScript: no build step, no framework and no server-side code.

## Pages

| Page | Content |
| --- | --- |
| `index.html` | Home: hero, origin reel, coffee collection and sample cart, value chain, Coffee Matchmaker, partner equipment, FAQ, contact form |
| `our-story.html` | About MADECAF: mission, vision, community gallery |
| `why-madagascar.html` | Origin, regions and terroir |
| `journal.html` | MADECAF Journal home |
| `journal-article.html` | Article: Madagascar's coffee story |
| `journal-processing.html` | Guide: Natural, Washed and Honey processing |
| `equipment-demo.html` | Placeholder for the external equipment retailer |
| `404.html` | "Page not found" page (picked up automatically by GitHub Pages and most static hosts) |
| `about.html` | Legacy URL, redirects to `our-story.html` |

## Run locally

Any static file server works, for example:

```bash
python -m http.server 8080
```

Then open <http://localhost:8080/>.

## Structure

```text
assets/
  css/style.css            Main design system
  css/journal.css          Journal home styles
  css/journal-article.css  Journal article styles
  css/enhancements.css     Accessibility and responsive layer, loaded last on every page
  js/main.js               Cart, dialogs, matchmaker, origin reel, navigation
  images/                  Photography and illustrations
```

The header, footer and policy dialogs are repeated in each HTML page. Edit them on every page when they change.

## Static features

- **Sample cart** stored in `localStorage`. Checkout opens WhatsApp with the order details pre-filled.
- **Contact form**: on submit, the enquiry is offered as a pre-filled WhatsApp message (there is no backend).
- **Coffee Matchmaker** turns buyer preferences into a sourcing brief that can be inserted into the contact form.
- **FAQ** built with native `<details>` elements, so it works without JavaScript.

## Accessibility

The site targets WCAG 2.1 AA:

- "Skip to main content" link and visible keyboard focus on every page
- Dialogs and cart drawer: focus moves inside, is trapped while open, returns to the trigger on close, and `Escape`
  closes them. Closed dialogs are `inert`.
- Filter and format choices are toggle buttons (`aria-pressed`), and filter results are announced
- The origin reel can be paused, its timeline is a keyboard-operable slider, and it starts paused when the user
  prefers reduced motion
- Form fields have labels and `autocomplete` tokens
- Animations are disabled under `prefers-reduced-motion`
- Layout checked from 320 px wide with no horizontal scrolling

## Responsive images

Photos are progressive JPEGs (quality 80). When adding new photos, keep them under about 1400 px wide and
compress them before committing.
