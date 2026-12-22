# Robert Bicknell: portfolio

My personal website: who I am, what I build, and how to reach me.

**Live site:** [robert-bicknell.com](https://robert-bicknell.com)

![The homepage: "Engineering digital experiences with precision" beside wide copper ribbons](public/images/projects/portfolio-2.webp)

## What's in it

- **Homepage:** selected work, capabilities, experience, and a contact form
- **Five case studies:** what each project is for, what I did, and how it was built
- **Dark and light themes**, matched to your system or chosen by you
- **Moving copper ribbons** you can pause. They stay still if your system asks for less motion

## How it's built

- **Copper ribbons:** an original WebGL shader, drawn in a web worker so the page stays responsive. If that fails, it draws on the page instead, then falls back to a still glow.
- **Copper Reveal:** a short opening drawn from the logo, once per visit. It ends the moment you scroll or press a key.
- **Copper Tide:** changing the theme spreads the new colours from the button as a wave with a copper edge.
- **Page transitions:** the browser animates between the homepage and the case studies, using ordinary links and full page loads.
- **Motion you control:** the Pause motion button and your system's reduced-motion setting both stop everything that moves.

[docs/architecture.md](docs/architecture.md) explains how the parts fit together.

## Built with

| Part | Tools |
|---|---|
| Pages | Next.js, React, TypeScript |
| Styling | Tailwind CSS, with one set of design tokens for both themes |
| Copper ribbons | WebGL, drawn in a web worker so the page stays responsive |
| Contact form | A Next.js API route and Nodemailer |
| Testing | Playwright in Chromium, Firefox and WebKit, axe, Lighthouse |

I designed and built this site with AI-assisted development.

## Run it on your computer

You need Node.js 24.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

To send real messages from the contact form, copy `.env.example` to `.env.local` and fill in the Gmail values. Never commit that file.

| Variable | What it is for |
|---|---|
| `GMAIL_USER` | The Gmail address the contact form sends from |
| `GMAIL_APP_PASSWORD` | An app password for that address |
| `ENABLE_DESIGN_PREVIEW` | Set to `1` to open the `/design-system` page locally. Leave it unset in production |

## Check it

| Command | What it does |
|---|---|
| `npm run lint` | Code style and color contrast |
| `npm run test:unit` | Contact form rules, without sending email |
| `npm run test:e2e` | The whole site in three browsers |

[tests/README.md](tests/README.md) explains the tests. [docs/portfolio-2](docs/portfolio-2/README.md) holds the design and engineering notes.

## Contact

Use the form on [robert-bicknell.com](https://robert-bicknell.com/#contact), or find me on [GitHub](https://github.com/RBicknell0523).
