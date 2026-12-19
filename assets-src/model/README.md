# Character model masters

## Current stand-in (wired)

`public/stage/v1/prerna.desktop.glb` (and `.mobile.glb`) currently hold a **Microsoft Rocketbox** character from [Avatar Studio](https://memoriesrohit.github.io/avatar-studio/) (MIT), used so walk / talk / gestures work end-to-end.

This is **not** the final Prerna face — swap later with a custom Prerna mesh that keeps the same clip names.

## Clips present on the stand-in

`Idle`, `Walk`, `Wave`, `Talk`, `Confident`, `Argue`, `Cheer`, `Laugh`, `Drink`, `Clap`, `Think`, `Shrug`, `Phone`

(`Listen` / `Point` fall back in code.)

## Replacing with Prerna

1. Drop `prerna.desktop.glb` / `prerna.mobile.glb` into `assets-src/model/` or directly into `public/stage/v1/`.
2. Keep clip names above (plus optional `Listen`, `Point`).
3. Run `npm run validate:model`.
