<div align="center">

# Rishitha Tedlapalli

**AI & Data Science student · Creative developer · Healthcare AI builder**

A warm, editorial portfolio featuring a giant typographic hero, WebGL surface-reactive cursor ripples, scroll-driven 3D carousels, and an interactive periodic-table toolkit.

[GitHub](https://github.com/Rishitha7272) · [Email](mailto:tedlapallirishitha@gmail.com) · [Portfolio Repo](https://github.com/Rishitha7272/portfolio)

</div>

---

## About

Hi, I'm **Rishitha Tedlapalli**, a third-year B.Tech student in Artificial Intelligence and Data Science at Kalasalingam Academy of Research and Education (graduating 2028). I build full-stack web products and clinical AI systems, and I care about interfaces that feel considered and crafted.

- **Projects launched:** `6+`
- **Academic CGPA:** `9.67` (Gold Medalist, Dept. of AI & DS)
- **ACM Student Chapter roles:** `2` (Web Developer, then Secretary)
- **B.Tech graduation:** `2028`

---

## What's on the Page

| Section | What it shows |
| :--- | :--- |
| **Hero** | Full-width `DEVELOPER` headline, circular curtain intro, intro bio, focus areas, four animated stat cards, nested magnetic **View projects** button (with `#291C0F` circle-reveal transition), and pill-morphing **Download CV** button (`resume.pdf`) |
| **Statement & Proud Moments** | Scroll-revealed mission statement followed by a pause-on-hover **Proud moments** card carousel |
| **Skills** | **Always building** list with scroll-driven active row highlighting covering Python, React.js, Full Stack Web, AI & Deep Learning, Core CS, DevOps, UI/UX, AWS & Cloud, Big Data Analytics, and Data Visualization |
| **Academic Journey** | Scroll-driven 3D helical timeline (`2021` → `Now`) with container-query cards, university progress bar, coursework tags, and a floating year spark |
| **Toolkit** | 36 tools in a 9-column periodic-table grid filterable by **Web Dev**, **AI / ML**, **Data Science**, and **DevOps**, paired with a floating hexagonal spotlight |
| **Featured Projects** | Draggable 3D reel-wall carousel of 10 cards (`#291C0F` background, `#FDF8F3` cards) that focuses on click and opens GitHub |
| **Cursor Effect** | Full-viewport WebGL ripple overlay (`ogl`) that samples the color of the exact DOM element under the cursor |

---

## Featured Work

- **MediConnect.AI · Healthcare platform** (`2nd` at Innovatron 2026) — Video consults, lab reports, pharmacy, and a RAG symptom chatbot. (`Python · React.js · Gemini API`)
- **CapacityCare · Hospital analytics** (`4` analysis areas) — Interactive views of resources, staff, disease trends, and treatment cost. (`React.js · Node.js · MongoDB`)
- **MARGAURA · AI road intelligence** (`Winner` at Future 6.0 Hosur) — Detects road hazards on Android and shows AR retrofit views. (`Android · Computer Vision · AR`)
- **CAN-Guardian · Clinical decision support** (`3` data sources fused) — Fuses clinical data, ECG, and R-R intervals to classify 4 disease stages with SHAP explainability. (`Python · Transformer · SHAP`)
- **SurplusLink · Food rescue network** (`6` team members) — Connects surplus food with people in need. (`Team project · Prototype`)
- **ACM Student Chapter · Leadership** (`400+` students reached) — Web Developer (Aug 2025 – Jul 2026) and Secretary (Aug 2026 – present). Built the chapter site and event pages in React.js.

---

## Design System

The aesthetic is warm, editorial, and typographic—alternating cream, sand, charcoal, and deep brown sections with **Open Sans** throughout.

| Token | Role | Value |
| :--- | :--- | :--- |
| `--bg` | Light sections, project & journey card faces | `#FDF8F3` |
| `--brown` | Intro curtain, hero headline, buttons, projects backdrop | `#291C0F` |
| `--ink` | Primary light-section text, menu drawer | `#1C1A17` |
| `--ink2` | Statement, Proud Moments, active skill row | `#31302C` |
| `#1D1A15` | Academic Journey section background | `#1D1A15` |
| `--sand` | Stat cards, hover accents, italic highlights | `#CFC5B4` |
| `--taupe` | Eyebrows, secondary accents, back-to-top button | `#A39988` |

---

## Tech Stack

- **HTML5 & CSS3** — Custom properties, CSS 3D perspective transforms, container queries (`cqw`), `clip-path` transitions
- **Vanilla JavaScript (ES Modules)** — `IntersectionObserver`, `requestAnimationFrame` spring & scroll physics, zero idle loops
- **WebGL (`ogl`)** — Custom instanced wave & composite shaders for the surface-sampling cursor ripple (`RippleDistortion.js`)
- **No build step required** — Served directly as static files + native ES modules

---

## Run Locally

```bash
git clone https://github.com/Rishitha7272/portfolio.git
cd portfolio
npm install
python3 -m http.server 8000
```

Then open [http://localhost:8000/landing_page.html](http://localhost:8000/landing_page.html).

*(An HTTP server is required because `<script type="module">` and import maps do not run over `file://`.)*

---

## Project Structure

```text
.
├── landing_page.html       # Main portfolio page
├── RippleDistortion.js     # WebGL cursor ripple module (ogl)
├── RippleDistortion.css    # Full-viewport transparent ripple overlay styles
├── projects.js             # 3D reel-wall projects carousel controller
├── projects.css            # 3D reel-wall & project card styles
├── reel-wall/
│   └── src/
│       ├── projects.js     # 10 project/achievement card entries
│       ├── reelPose.js     # Pure 3D ring & deal math
│       └── reelPose.test.js# Unit tests (node --test)
├── resume.pdf              # Downloadable CV linked to Download CV button
├── package.json            # ogl dependency
└── README.md
```

---

## Customize

- **Content:** Edit hero copy, stats, skills, timeline milestones, and toolkit items directly in `landing_page.html`, and project cards in `reel-wall/src/projects.js`.
- **Colors:** Update the CSS variables in `:root` at the top of `landing_page.html`.
- **CV:** Replace `resume.pdf` in the root directory.
- **Links:** Update the LinkedIn, GitHub, email, and phone links in `landing_page.html`.

---

## Roadmap

- [x] Responsive layouts and full-screen burger navigation drawer
- [x] `prefers-reduced-motion` support across animations
- [x] Idle `requestAnimationFrame` optimization across WebGL, 3D helix, and 3D reel wall
- [ ] Case-study pages for CAN-Guardian and MediConnect.AI
- [ ] Lighthouse pass for performance and accessibility

---

## Contact

I'm looking for research and internship opportunities, and I'm planning a Master's program starting Fall 2028.

- **Email:** [tedlapallirishitha@gmail.com](mailto:tedlapallirishitha@gmail.com)
- **GitHub:** [Rishitha7272](https://github.com/Rishitha7272)

<div align="center">

Designed and built by Rishitha Tedlapalli · © 2026

</div>
