# North Star Bakery Website

A four-page static website for the fictional North Star Bakery, built for Intro to Web Development with HTML5 and one shared CSS file. It uses no JavaScript, frameworks, or external libraries.

## Files

```
north-star-bakery/
├── index.html      Home: welcome, audio welcome, "What we're known for", featured item, hours and location
├── products.html   Products: breads, pastries, and cakes with descriptions and price ranges
├── about.html      About: story, sourcing philosophy, staff highlights
├── contact.html    Contact: inquiry and pre-order form, location, hours
├── css/
│   └── styles.css  Shared styles for all pages
└── media/          Images and audio from the provided Bakery_c.zip
```

## How to view the site locally

1. Keep the folder structure as shown above (the pages look for `css/` and `media/` next to them).
2. Double-click `index.html`, or drag it into Chrome, Edge, Firefox, or Safari.
3. Use the navigation bar at the top to move between pages.

## Where each requirement is met

| Requirement | Location |
| --- | --- |
| Logo / storefront image | Logo in every page header; storefront photo on Home and About |
| Product image | `bakery-bread_c.png` on Products (Pastries section) |
| Signature Loaf figure with caption | `<figure>` + `<figcaption>` on Products (Breads section) |
| Responsive `<picture>` image | Featured item of the week on Home (wide image on screens 768px and wider, square image on phones) |
| Audio welcome with fallback text | Home page `<audio>` |
| Form: name, email, pickup date, request type, item details, allergy notes | Contact page |

## Design decisions

- **Colors:** four main colors taken from the logo: brown (headings, links, buttons, footer), dark brown (body text), wheat tan (borders only, because it is too light to read as text), and cream (page background), with white for cards. They match the "warm, handmade, community centered" brand tone, and all text passes WCAG AA contrast.
- **Fonts:** two font families, both common system fonts: Trebuchet MS for headings, navigation, and buttons, and Georgia for body text. Nothing needs to load from the internet.
- **Layout (mobile-first, Flexbox):** the base styles are for phones, where everything stacks in a single column. One media query at 768px switches the Flexbox containers to rows, so text and images sit side by side and cards line up three across. The header and navigation also use Flexbox and wrap onto two lines on narrow screens.
- **Semantic HTML:** each page uses `header`, `nav`, `main`, `section`, `article`, and `footer`, with exactly one `<h1>`.
- **Accessibility basics:** descriptive alt text on every image, a `<label>` for every form field, form fields grouped with `<fieldset>` and `<legend>`, a table for the hours, a "Skip to main content" link, and a visible outline when tabbing through links and fields.
- **Media loading:** the audio uses `preload="none"` so the file doesn't download until the visitor presses play.

## Assumptions I made

The brief didn't include some details, so I filled them in with reasonable choices:

- **Business details:** the address, phone number, email, hours, staff names, founding year, and prices are made up. The phone number uses the fictional 555 range, and the email uses `.example`, a domain reserved for examples.
- **Required form fields:** name, email, request type, and item details are required. The pickup date and allergy notes are optional, because general questions don't need a pickup date and not everyone has allergies.
- **Media file names:** the brief lists `.jpg` files (for example `bakery-bread.jpg`), but the zip contains `.png` files ending in `_c` (for example `bakery-bread_c.png`). I used the files exactly as provided.
- **Extra audio file:** the zip also had `bakery-welcome-mixed_c.mp3`, which isn't in the brief, so I used the plain `bakery-welcome_c.mp3`.
- **Audio instead of video:** the brief asks for a behind-the-scenes video *or* an audio welcome. I used the audio welcome and left out `bakery-behind-scenes_c.mp4` because the video is about 99 MB, which is too large to upload to GitHub (25 MB per file).
- **Featured item:** I chose cookies as the "featured item of the week" because the two feature images show a cookie display.

## Limitations

1. **The form doesn't send anywhere.** A static site has no server to receive submissions, so the form's `action="#"` is a placeholder. The browser still checks that required fields are filled in and that the email looks valid.
2. **Large images.** The photos are 1-2.7 MB each, so the pages could load slowly on a phone. On a real site I would convert them to smaller JPG files.
3. **No captions or transcript.** None was provided for the audio welcome, so deaf and hard-of-hearing visitors can't get that content.
4. **Pickup date limits.** Without JavaScript, the form can't stop someone from choosing a Monday (when the bakery is closed) or a past date. A note beside the field tells visitors about Mondays instead.

## Testing

- Opened all four pages and confirmed every image, the stylesheet, and the audio load (no broken links).
- Checked that each page has exactly one `<h1>` and every image has alt text.
- Resized the browser to phone width (375px): the `<picture>` element switched to the square image, the layout stacked into one column, and nothing scrolled sideways.
- Submitted the empty form and confirmed the browser blocks it until the required fields are filled in.
- Clicked through the navigation on every page to confirm the links work and the current page is highlighted.
