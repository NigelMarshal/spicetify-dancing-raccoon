# Pedro - Dancing Raccoon

![play-preview](https://github.com/NigelMarshal/spicetify-dancing-raccoon/assets/11574237/8fc88000-f2c4-49f0-990d-947bf1458c06)


Transform your Spotify experience by replacing the small album art in the bottom bar with a video of the famous raccoon, dancing faster or slower with your song's BPM

## Features
- Sets the video speed from the music's BPM. The moves are not lined up with each beat. Without a BPM (a podcast, some songs) the raccoon dances at normal speed.
- Automatically lays the dancing raccoon over the album art. A click still does what it does on the album art.
- Stands still when your system asks for less motion.

## Install

You need [Spicetify](https://spicetify.app). With its [Marketplace](https://github.com/spicetify/marketplace): open Marketplace in Spotify, go to Extensions, search for "Pedro - Dancing Raccoon" and install it.

By hand: put [`marketplace/dancing-raccoon.js`](marketplace/dancing-raccoon.js) in Spicetify's `Extensions` folder (it is next to the file that `spicetify -c` names), then:

```sh
spicetify config extensions dancing-raccoon.js
spicetify apply
```

## How to build it

You need [Node.js](https://nodejs.org) 24 and, to see it in Spotify, [Spicetify](https://spicetify.app).

```sh
git clone https://github.com/NigelMarshal/spicetify-dancing-raccoon.git
cd spicetify-dancing-raccoon
npm install
npm run build-local
```

This writes `dist/dancing-raccoon.js`. `npm test` runs the tests and `npm run types` checks the types.

To use your own build in Spotify (`build` overwrites `dancing-raccoon.js` in Spicetify's `Extensions` folder):

```sh
npm run build
spicetify config extensions dancing-raccoon.js
spicetify apply
```

`npm run watch` does the same as `npm run build`, again after each change.

## Made with

- TypeScript, bundled by [esbuild](https://esbuild.github.io) 0.28 (`build.mjs`)

## Docs
Check out [Spicetify's docs](https://spicetify.app/docs/development/extensions)!
