# MAHAN RAHIMI Personal Portfolio

A Persian, RTL, three-page personal portfolio built with plain HTML, CSS and JavaScript.

## Pages
- `index.html`: home
- `about.html`: about
- `contact.html`: social links

## Run locally in Termux
```bash
bash run-local.sh
```
Then open `http://127.0.0.1:8080` in your phone browser.

## Publish with GitHub Pages
```bash
bash push-to-github.sh
```

Site URL: `https://mahanrip91.github.io/mahan-rahimi-portfolio/`

## Files
- `assets/style.css`: layout, colors and components
- `assets/motion.css`: animations, hover effects and reduced-motion rules
- `assets/main.js`: menu, scroll reveal, pointer effects and page transitions
- `assets/icons/`: social logos used on the contact page

## Notes
- No framework, package install or build step.
- The Vazirmatn font is stored in `assets/fonts/`, so nothing is loaded from a CDN.
- Animations use `transform` and `opacity`, and respect `prefers-reduced-motion`.
- If `main.js` fails to load, the page falls back to a static, fully visible version.
- External links open with `rel="noopener noreferrer"`.

## Icons
Telegram, X, Instagram and GitHub come from [Simple Icons](https://simpleicons.org) (CC0). The Rubika and Eitaa icons are taken from the official rubika.ir and eitaa.com sites. All logos belong to their owners.

To re-download the font subsets:
```bash
python download-fonts.py
```
