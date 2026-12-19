# Youth Tribe website

A static website (HTML, CSS and plain JavaScript, no build step) for Youth Tribe, the youth fellowship of Christian Living Church.

## Open it

Double-click `index.html`. It opens in your browser, and every page and link works straight from the folder.

## What's inside

| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | About Youth Tribe: purpose, vision, mission and leaders |
| `our-church.html` | Christian Living Church |
| `activities.html` | Activities & Events |
| `gallery.html` | Gallery, with a full-screen photo viewer |
| `youth-games.html` | Youth Games (links to the game website) |
| `devotion.html` | Devotion (links to the devotion website) |
| `connect.html` | Connect With Us, with a contact form |
| `css/style.css` | All the styling |
| `js/site-config.js` | **Links, email and phone number. Edit these here.** |
| `js/main.js` | Menu, gallery viewer, event filter and contact form |
| `images/photos/` | Photos. See `_PHOTO-GUIDE.txt` in that folder. |
| `images/logos/` | Logos and icons |

## Things to update before going live

1. **Links.** In `js/site-config.js`, replace each `"#"` with the real web address for:
   - the church website
   - the game website
   - the devotion website
   - Facebook and Instagram

   Links still set to `#` show a "coming soon" message when clicked.
2. **Email and phone.** Also in `js/site-config.js`. The Connect form sends to `youthEmail`.
3. **Photos.** Follow `images/photos/_PHOTO-GUIDE.txt`: put your photo in the folder and give it the same file name as the placeholder.
4. **Text.** The text uses the real Youth Tribe details. To change it, edit each `.html` file directly in Notepad or VS Code. Shared details such as the footer and the Sunday 3:00 PM schedule appear on every page, so use your editor's search-and-replace across files.

## How the contact form works

A static site can't send email by itself. When a visitor presses **Send Connect Card**, their own email app opens with the message already written and addressed to `youthEmail`; they just press Send.

## Putting it online (free options)

Upload the whole folder to any static host, such as Netlify Drop, GitHub Pages or Cloudflare Pages. No server or database is needed.
