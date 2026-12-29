# STARFORGE

**Your universe. Your civilization.**

STARFORGE is an ambitious space-civilization sandbox concept. This repository contains the first browser prototype.

## Current prototype

- Browser-based 3D scene using Three.js
- A starter planet and starfield
- A controllable scout ship
- Keyboard controls on desktop and touch controls on mobile
- Three local save slots with JSON backup and restore
- A ship builder with saved blueprints
- Built as a static site for GitHub Pages

## Run it

Open `index.html` through a local static web server, or publish the repository with GitHub Pages. Three.js is loaded from jsDelivr, so an internet connection is required.

## Controls

- **W / Up:** accelerate
- **S / Down:** reverse
- **A / Left:** turn left
- **D / Right:** turn right
- **Shift:** boost
- On phones, use the on-screen flight controls.

## Save backups

Open **Single Player** and choose **Back Up Saves** to download all three local save slots as a JSON file. On another browser or device, choose **Restore Saves** and select that file. Restoring replaces the save slots currently stored in that browser. Save data stays in browser storage until you back it up.

## Project structure

- `index.html` — page and HUD
- `styles.css` — responsive interface
- `src/main.js` — Three.js scene and flight prototype

## Development approach

Build STARFORGE in small, testable stages. The first goal is a fun single-player prototype; persistent multiplayer and large-scale server infrastructure come much later.

This is an early prototype, not the finished game.

