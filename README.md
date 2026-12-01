# Welcome to Bolivia 🇧🇴

An interactive, photograph-led cultural conversation lesson for one-to-one English teaching.

**Ten extraordinary Bolivian stories:** a navy without an ocean, a backwards clock, a wall of dinosaur tracks, La Paz's traffic zebras, the Titicaca water frog, Salar de Uyuni's sky mirror, Potosí's silver mountain, 37 official languages, Amazonian river dolphins, and pre-Inca Tiwanaku.

## How to teach it

1. **Show the real photo and ask the opening question.** Invite the student to guess.
2. **Reveal the story.** Discuss the facts, surprising details and a couple of useful words.
3. **Bring it home.** Ask the companion question about the student's country, city or culture.

Navigate with the **← → arrow keys** or the controls at the bottom, **space** to reveal, **☰ Facts** to jump between topics, **⛶** for fullscreen, and **Print** to produce a printable lesson.

## Open the site

Once GitHub Pages is enabled, this repository will serve the lesson at:

**https://vagabondigital.github.io/WelcomeToBolivia/**

To enable: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**.

Alternatively, clone or download this repository and open **index.html** in Chrome. The photographs are referenced from \`assets/photos/\`, not loaded directly from Wikimedia.

## Actual photographs, not broken hotlinks

Photo sources and Commons licence information are in **[PHOTO_CREDITS.md](PHOTO_CREDITS.md)** (created by the image-download workflow).

- **Local assets:** \`assets/photos/*.jpg\`
- **Manifest and downloader:** \`scripts/fetch_commons_photos.py\`
- **GitHub Action:** \`.github/workflows/fetch-photos.yml\`

The GitHub Action retrieves eleven freely licensed photographs through the Wikimedia Commons API and commits the image bytes to the repository. It also records creators and licence information. To refresh the images, run **Actions → Download and store Bolivia photographs → Run workflow**.

If the action reports a problem, inspect its logs. The HTML displays a clear missing-photo message rather than silently misrepresenting an emoji as a photograph. Do not assume the images are present until \`assets/photos/\` contains the files.

## Scope

This is a temporary standalone lesson project. If it proves useful in real classes, its content and functionality can be considered for integration into **Atlas Compass**.

The factual source and original photo page for each lesson are linked from within the lesson. Photographs remain the work of their respective creators and are reused according to the licences on their Wikimedia Commons source pages.
