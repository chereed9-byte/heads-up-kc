# Heads Up KC

A mobile-first prototype app for Kansas City (MO and KS): live police and crash heads-ups, highway traffic, a map, restaurant, grocery, clothing and gas deals, big events, game-day hangouts, a newcomers section, and a page where businesses post deals. Every section has filters and search.

Everything on screen is **sample data**. Names, prices, dates and map positions are made up.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page shell, loads the three scripts |
| `css/styles.css` | Sharp, big-tap-target styles. All colors come from variables |
| `js/theme.js` | Theme engine: Auto/Light/Dark, team and color themes, custom colors. Loaded in `<head>` so the saved theme applies before the page draws |
| `js/data.js` | Sample alerts, roads, deals, gas, events, game spots, tips, map coordinates |
| `js/map.js` | Map tab: real street map (Leaflet + OpenStreetMap tiles, nearby pins grouped with Leaflet.markercluster) when tiles can load, otherwise a drawn fallback map. Same pins and filters either way |
| `js/app.js` | Tabs, filters, search, forms, saving to the browser |

## Themes

Tap **Theme** in the header. Pick Auto, Light or Dark, then a team theme (Chiefs, Royals, Sporting KC, KC Current, KC Monarchs, KC Symbol), a color theme (KC Classic, Ocean, Forest, Sunset, Violet, Graphite), or choose your own two colors. Team themes use team-style colors only, with no logos, and aren't affiliated with any team. To add a theme, add one line to `THEMES` in `js/theme.js` with four colors. Text colors and the dark-mode version are worked out automatically.

Posted alerts, tips, "I'm going" taps and posted deals are saved in the browser (`localStorage`) on one device only.

## Turning it into a real app

1. **Traffic and roads:** pull from KC Scout and the MoDOT and KDOT feeds. Replace `roads` in `data.js`, and draw real highway geometry.
2. **Map:** the street map already uses Leaflet with OpenStreetMap tiles. Run the app from a web server (`python3 -m http.server`) or host it; some previews block outside map images and show the drawn fallback instead. OpenStreetMap's tile servers are only for light use, with attribution. Before launch, switch to a paid tile provider or your own. Replace the approximate sample pin positions with real geocoded addresses.
3. **Road and safety alerts:** these come from users. Needs accounts, report expiry, confirm voting, rate limits and moderation. The app frames officer notices as public safety (slow down, move over), shows a follow-the-law notice, and only labels sobriety checkpoints "Official notice" when an agency announced them. Keep that framing. Before launch, check current Apple App Store and Google Play rules on law-enforcement and checkpoint content, and have a lawyer review the wording and your state rules. Ideally pull officer-related notices from official agency feeds instead of user reports.
4. **Deals:** add a backend so businesses can sign up, verify, and post. Review before publish. This is the likely revenue source (featured deals).
5. **Gas prices:** license a price data provider or crowdsource and verify.
6. **Events:** pull from venue calendars (Convention Center, Plaza, Crown Center, Power & Light, Union Station) and team schedules.
7. **Address lookup:** geocode posted addresses so posted deals get map pins.
8. **Launch:** start with one slice, such as game-day traffic and parking plus deals, then add the rest.
