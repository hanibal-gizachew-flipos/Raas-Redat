# RAAS — Redat Station Desk (Frontend Demonstration)

A single responsive website for the Redat at Wukro Bus Station, rebranded with the RAAS black, white and crown-yellow identity.

## The two Redat actions

1. **ADD BUS** — type any bus number freely. There are no preset bus-number choices and this demo does not check a central registered-bus database.
2. **BUS DEPARTED** — select a bus previously added in this browser and confirm only after it has physically left.

No driver login or driver actions are required. The website does not add passenger management, seat counting, payment handling or other Redat responsibilities.

## Station shown

- Station: Wukro Bus Station
- City: Wukro
- Region: Tigray
- Country: Ethiopia

This is a fixed demonstration label. The site does not request GPS, detect the device location, or claim to verify that the Redat is physically at Wukro.

## Free GitHub Pages deployment

1. Create a GitHub repository, for example `raas-redat`.
2. Extract this ZIP and upload the **contents** to the repository root. `index.html` must be directly in the root beside `app.js`, `styles.css` and `station-config.js`.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site and open the URL shown there.

No Node.js, framework, package installation, build process, or paid hosting is required.

## Important demonstration limitation

This is a frontend-only presentation demo. Bus additions and departure confirmations are stored in the current browser's local storage. They are not sent to a central server and are not shared with other Redats or stations. Clearing browser data may erase them. The demo intentionally allows any typed bus number; it does not validate registration against central records. Do not use these local browser records as official operational records. A real multi-station service requires a secure backend to authenticate the Redat, identify the assigned station, validate bus records and store operations centrally.

## Included

- One RAAS Redat station website
- Exactly two station actions
- Free typing for any bus number
- Fixed Wukro, Tigray, Ethiopia station label
- Bus departure selection from buses added in the same browser
- Responsive phone, tablet and desktop layout
- RAAS app-icon asset and black / white / yellow design system
- No external JavaScript libraries or build dependencies
