# czml-editor

Visual editor for KML and CZML documents

https://www.visionport.com/cesium-kml-czml-editor/

## Prerequisites

- Node.js (tested on v24)
- Yarn 1.x

## Build

The `cesium-img-selector` dependency is vendored under `3dparty/cesium-img-selector/` (an inlined source tree, not a submodule). Its `dist/` is gitignored and must be built from source before the editor can build. The `prebuild` script does this automatically.

```sh
yarn install
yarn build
```

`yarn build` runs:

1. `prebuild` — builds the vendored selector:
   - `cd 3dparty/cesium-img-selector && yarn install && yarn build` (produces `3dparty/cesium-img-selector/dist/`)
   - `yarn install --check-files` (re-links the `file:3dparty/cesium-img-selector` dependency so it points at the freshly built `dist/`)
2. `tsc -b && vite build` — type-checks and bundles the editor into `dist/`

## Development

```sh
yarn install
yarn dev
```

If this is a first time run, run `yarn build`.


If you change files under `3dparty/cesium-img-selector/`, rebuild it and refresh the link before the editor picks up the changes:

```sh
yarn build-img-selector
yarn install --check-files
```

## Building for visionport.com

Running `bin/build` will build the site and copy it to the `dist` directory. You can then serve that directory statically.

`bin/build` also turns on Google Analytics by passing the `VITE_GA_ID` build argument. Any other build, such as a plain `docker build` for a private install, has no analytics.

The Cesium ion token for the public site is not in git. Before running `bin/build`, put it in `.env.production` in the repository root on the build server, as `VITE_CESIUM_ION_TOKEN=<token>`. Use a token restricted to the visionport domain, since it is visible in the built JavaScript. Without one, Cesium falls back to its default token and shows a banner.

This script automatically deletes the container, but *not* the image. You can also recreate the app without rebuilding the image by passing the `-r` flag.
