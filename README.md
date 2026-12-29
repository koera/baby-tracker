# Baby Tracker

One-tap logging of feeds, diaper changes, vitamins and medicine, with statistics, optional values
(e.g. glycemie) and interval reminders. Angular 19 (standalone, signals) + Capacitor, data stored on the device.

## Commands

```bash
npm install
npm start            # dev server on http://localhost:4200 (use the browser's phone view)
npm test             # unit tests (Jest), 96 tests
npm run test:watch
npm run test:ci      # with coverage
npm run build        # production build to dist/baby-tracker/browser
```

## Run on an iPhone (needs a Mac with Xcode)

```bash
npm run build
npx cap add ios        # first time only
npx cap sync ios
npx cap open ios       # then press Run in Xcode, with your iPhone selected
```

Local notifications ask for permission on first use. Change `appId` in `capacitor.config.ts`
to your own reverse-domain id before publishing.

## Structure

- `src/app/core`: models, storage, reminders, store (signals), statistics
- `src/app/components`: icon, tab bar, action card, latest list, keypad, charts, chip group, action form
- `src/app/pages`: Today, Value entry, Statistics, New action
- `src/testing/fakes.ts`: in-memory storage, clock and reminder fakes shared by the specs
- Every `*.ts` component, page and service has a `*.spec.ts` next to it.
