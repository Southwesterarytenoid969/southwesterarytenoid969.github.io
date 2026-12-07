# viveksugan.github.io

Personal website of Dr. rer. nat. Vivekanandhan Viswanathan, served with GitHub Pages at https://viveksugan.github.io

Plain HTML, CSS and JavaScript, no build step. All content is in `index.html`; scripts only add behaviour.

| File | What it is |
|---|---|
| `index.html` | All page content |
| `assets/site.css` | Styles, light and dark themes |
| `assets/site.js` | Theme toggle, mobile menu, tabs, signal illustration |
| `assets/build.js` | Optional "watch this page build itself" animation, loaded only on request |
| `assets/fonts/` | Self-hosted Archivo and Source Sans 3 (SIL Open Font License) |
| `portrait.jpg`, `og-image.png` | Portrait and social sharing image |
| `Vivekanandhan_Viswanathan_CV.pdf` | Public CV (no phone number) |

## Versions (branches)

- `main`: the live site (currently the astra version)
- `astra`: restructured site following the "astra" review brief
- `OG`: the original site as first published, kept for rolling back
- `dark-mode`: the original site plus a light/dark toggle
- `backup-before-dark-mode`: same content as `OG`

To roll back, point `main` at another branch, for example: `git push --force origin OG:main`
