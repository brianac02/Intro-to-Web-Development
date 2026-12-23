# North Star Bakery Website

A four-page static website for the fictional North Star Bakery, built for Intro to Web Development with HTML5, one shared CSS file, and plain JavaScript. It uses no frameworks or external libraries.

## Files

```
north-star-bakery/
├── index.html      Home: welcome, audio welcome, "What we're known for", featured item, hours and location
├── products.html   Products: breads, pastries, and cakes with descriptions and price ranges
├── about.html      About: story, sourcing philosophy, staff highlights
├── contact.html    Contact: inquiry and pre-order form, location, hours
├── css/
│   └── styles.css  Shared styles for all pages
├── js/
│   ├── bake-box.js Item data, saved box, and pickup date logic (shared)
│   ├── products.js Bake Box buttons and summary on the Products page
│   └── contact.js  Form validation and box summary on the Contact page
└── media/          Images and audio from the provided Bakery_c.zip
```

## How to view the site locally

1. Keep the folder structure as shown above (the pages look for `css/`, `js/`, and `media/` next to them).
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
| Interactive feature | Bake Box on Products (`js/products.js`, `js/bake-box.js`) |
| JavaScript form validation | Contact page (`js/contact.js`) |
| Browser storage | `localStorage` key `northStar.bakeBox`, saved on Products and loaded on Products and Contact |

## The Bake Box

**User need:** different items need different notice, so a customer ordering several things has to work out when they can all be picked up. The Bake Box answers that. Visitors add items on the Products page, and the page shows the earliest day the whole box can be ready, which item is setting the wait, and a price estimate.

- **Data:** `CATALOG` is an array of item objects (name, price range, lead time). The box is an object of item ids and quantities.
- **Pickup date:** the slowest item sets the wait. The date then skips Mondays and holidays.
- **Storage:** only ids and quantities are saved, never names, prices, or contact details. Saved data is checked when it is loaded, so old or damaged data can't break the page. `localStorage` is used instead of `sessionStorage` so the box is still there if the visitor comes back another day.
- **Contact form:** the box is attached to the request, "Pre-order" is selected, and item details become optional because the box already lists the items.

## Form validation

Each field has its own small rule function that returns a message, or an empty string if the value is fine.

| Field | Rule |
| --- | --- |
| Name | Required |
| Email | Required, and must match an email pattern |
| Request type | Required |
| Pickup date | Required for orders, with enough notice, and not on a closed day |
| Item details | Required unless a Bake Box is attached; 10 to 500 characters (no minimum with a box) |
| Allergy notes | Optional, up to 300 characters |

Messages appear under the field, focus moves to the first problem, and everything already typed is kept. Without JavaScript, the browser's built-in checks still run.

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
- **Required form fields:** name, email, request type, and item details are required. The pickup date is required for orders but not for general questions, and item details are optional when a Bake Box is attached. Allergy notes are always optional.
- **Notice and holidays:** pre-orders need 2 days, or 3 for croissants and custom cakes. The bakery is closed on Christmas Day and New Year's Day.
- **Media file names:** the brief lists `.jpg` files (for example `bakery-bread.jpg`), but the zip contains `.png` files ending in `_c` (for example `bakery-bread_c.png`). I used the files exactly as provided.
- **Extra audio file:** the zip also had `bakery-welcome-mixed_c.mp3`, which isn't in the brief, so I used the plain `bakery-welcome_c.mp3`.
- **Audio instead of video:** the brief asks for a behind-the-scenes video *or* an audio welcome. I used the audio welcome and left out `bakery-behind-scenes_c.mp4` because the video is about 99 MB, which is too large to upload to GitHub (25 MB per file).
- **Featured item:** I chose cookies as the "featured item of the week" because the two feature images show a cookie display.

## Limitations

1. **The form doesn't send anywhere.** A static site has no server to receive submissions, so a valid request shows a confirmation message instead, which says that nothing was actually sent.
2. **Large images.** The photos are 1-2.7 MB each, so the pages could load slowly on a phone. On a real site I would convert them to smaller JPG files.
3. **No captions or transcript.** None was provided for the audio welcome, so deaf and hard-of-hearing visitors can't get that content.
4. **Prices are listed twice.** They are in `products.html`, so they show without JavaScript, and in `CATALOG`. A price change has to be made in both places.
5. **Opening files directly.** Some browsers don't share `localStorage` between pages opened by double-clicking. If the box doesn't carry over to the Contact page, use the GitHub Pages link instead.

## Testing

- Opened all four pages and confirmed every image, the stylesheet, and the audio load (no broken links).
- Checked that each page has exactly one `<h1>` and every image has alt text.
- Resized the browser to phone width (375px): the `<picture>` element switched to the square image, the layout stacked into one column, and nothing scrolled sideways.
- Submitted the empty form and confirmed it is blocked, with a message under each required field and focus on the first one.
- Tried an incomplete email, a Monday, a holiday, a date that is too soon, and text that is too short or too long, then corrected them and confirmed the messages clear.
- Added, changed, and removed Bake Box items, then opened the Contact page and confirmed the same box appears there.
- Put damaged data in `localStorage` and confirmed the box is treated as empty instead of causing an error.
- Compared every name and price in `CATALOG` with the Products page.
- Clicked through the navigation on every page to confirm the links work and the current page is highlighted.
