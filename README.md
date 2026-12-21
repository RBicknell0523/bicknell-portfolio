# Robert Bicknell: portfolio

My personal website: who I am, what I build, and how to reach me.

**Live site:** [robert-bicknell.com](https://robert-bicknell.com)

![The homepage: "Engineering digital experiences with precision" beside wide copper ribbons](public/images/projects/portfolio-2.webp)

## What's in it

- **Homepage:** selected work, capabilities, experience, and a contact form
- **Five case studies:** what each project is for, what I did, and how it was built
- **Dark and light themes**, matched to your system or chosen by you
- **Moving copper ribbons** you can pause. They stay still if your system asks for less motion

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

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

To send real messages from the contact form, copy `.env.example` to `.env.local` and fill in the Gmail values. Never commit that file.

## Check it

| Command | What it does |
|---|---|
| `npm run lint` | Code style and color contrast |
| `npm run test:unit` | Contact form rules, without sending email |
| `npm run test:e2e` | The whole site in three browsers |

[tests/README.md](tests/README.md) explains the tests. [docs/portfolio-2](docs/portfolio-2/README.md) holds the design and engineering notes.

## Contact

Use the form on [robert-bicknell.com](https://robert-bicknell.com/#contact), or find me on [GitHub](https://github.com/RBicknell0523).
