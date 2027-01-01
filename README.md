# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Firebase Authentication

The app uses Firebase email/password authentication and Cloud Firestore. In your Firebase project, enable the Email/Password provider, create a user, and create a Cloud Firestore database. Copy `.env.example` to `.env.local` and fill in the web app's API key, auth domain, project ID, and app ID. Restart the Vite server after changing the environment file. The app redirects signed-out users to `/login` and returns signed-in users to the home page.

Health logs are stored in a per-user subcollection, for example `users/{uid}/sleep_logs`. Date/time values are Firestore timestamps; date-only values are `YYYY-MM-DD` strings; food entries are stored as a string array. Each document also has a server-generated `createdAt` timestamp.

Each log type has its own form component in `src/log-forms/`, so its fields and controls can be customized independently.

The dashboard timeline loads the signed-in user's logs for the selected local calendar day. Use the arrow buttons or swipe horizontally to move between days; future dates are unavailable.

In **Firestore Database → Rules**, restrict access to the signed-in user's own documents:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Deploying to GitHub Pages

The `Deploy to GitHub Pages` workflow publishes the `main` branch to
`https://natafaye.github.io/health-tracker/`. In the repository's **Settings → Pages**,
set the build and deployment source to **GitHub Actions**.

Add these repository Actions secrets under **Settings → Secrets and variables → Actions**:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

The workflow requires all four values to build and deploy. Also add `natafaye.github.io`
to **Authentication → Settings → Authorized domains** in the Firebase console, and
ensure Firestore security rules restrict access to each user's own data.
