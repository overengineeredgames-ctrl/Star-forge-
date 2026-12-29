# STARFORGE

**Your universe. Your civilization.**

STARFORGE is a fan-made browser remake inspired by Starcrest on Steam. It is an independent project and is not affiliated with Starcrest's developers or publisher.

## Current prototype

- Browser-based 3D scene using Three.js
- A starter planet and starfield
- A controllable scout ship
- Keyboard controls on desktop and touch controls on mobile
- Three local save slots with JSON backup and restore
- Rotating daily contracts for exploration, mining, and combat, with credit rewards and save-specific streaks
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

## Daily contracts

Open the star map during a save to see the UTC daily contract. Contracts rotate between visiting a system, mining meteor ore, and destroying patrol drones. The contract resets at 00:00 UTC. Claim the credit reward before then to build a streak; consecutive claims add a small bonus, capped at 100 CR. Contract progress and streaks are stored with each save slot.

## Project structure

- `index.html` — page and HUD
- `styles.css` — responsive interface
- `src/main.js` — Three.js scene and flight prototype

## Development approach

Build STARFORGE in small, testable stages. The first goal is a fun single-player prototype; persistent multiplayer and large-scale server infrastructure come much later.

This is an early prototype, not the finished game.

