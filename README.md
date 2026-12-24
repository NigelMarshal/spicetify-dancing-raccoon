# Pedro - Dancing Raccoon

![play-preview](https://github.com/NigelMarshal/spicetify-dancing-raccoon/assets/11574237/8fc88000-f2c4-49f0-990d-947bf1458c06)


Transform your Spotify experience by replacing the album art with a video of the famous raccoon dancing in sync to your song's BPM

## Features
- Syncs video playback speed with the music's BPM.
- Automatically replaces the album art with the dancing raccoon.

## How to run it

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
