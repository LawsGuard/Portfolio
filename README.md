# Anshul Sajit — Engineering Portfolio

Aerospace systems, controls, and robotics. This portfolio collects 18 engineering case studies, with an emphasis on what I contributed, how I approached the work, and what the results support.

![Portfolio preview featuring Anshul Sajit and a continuum robotic arm illustration](assets/social-preview.png)

## Start here

- [Continuum robotic arm](projects/continuum-arm.html) — my M.Sc. thesis project on an octopus-inspired robotic arm.
- [Morpheus rover](projects/morpheus-rover.html) — electronics team leadership, rover interfaces, and CAN bus integration.
- [Satellite docking](projects/satellite-docking.html) — a multibody simulation of a Stewart-platform-equipped spacecraft approaching and contacting an inactive satellite.
- [Download my CV (PDF)](Anshul-Sajit-CV.pdf) · [Connect on LinkedIn](https://www.linkedin.com/in/anshul-sajit-903177186/)

The homepage includes a searchable project archive, an interactive skill tree that links to project evidence, and a directory of the tools I use.

## Run locally

From the repository root, run:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open <http://localhost:8765/>. On Windows, use `py` if `python` is unavailable. The site uses plain HTML, CSS, and JavaScript; no package installation or build step is needed. The CV QR code uses the current site address, so the localhost preview is not reachable from another device.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | Homepage, skills, tools, and project archive |
| `projects/` | Individual case studies |
| `resume.html` | Web version of the public CV |
| `Anshul-Sajit-CV.pdf` | Downloadable public CV |
| `assets/` | Styles, scripts, illustrations, images, and bundled dependencies |

This repository contains the deployable site, not private project files or original application documents.

## Hosting on GitHub Pages

To publish the site, go to **Settings → Pages**, choose **Deploy from a branch**, and select **`main` → `/ (root)`**. The expected address is `https://lawsguard.github.io/Portfolio/` once GitHub Pages is enabled and the deployment completes.
