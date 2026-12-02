# GroupSync

Group project organizer built with React, Vite, Firebase Authentication, Firestore, and Firebase Hosting.

**Live:** https://groupsync-cs392.web.app

## Features

- Multiple projects with descriptions, deadlines, and invited teammates.
- Software, Research, Presentation, and Custom plans create editable tasks and distribute assignments evenly. Custom plans accept one task per line (up to 50); leaving the list blank uses five general project stages. No AI is used.
- Projects have a start date and final deadline. Generated task deadlines are spaced evenly through that period, ending on the final deadline. Short projects can have multiple tasks due on the same day. Every task deadline and assignment remains editable.
- Task creation, editing, deletion, priorities, assignment, search, member filters, and three status columns.
- Project progress and individual workload summaries.
- Shared, append-only contribution timeline with author, time, and contribution notes. Notes are self-reported; this is not independent verification of work.
- Explicit due-soon (next three days), due-today, and overdue labels, plus a personal reminder summary that refreshes while the app stays open. In-app reminders and personal `.ics` calendar export with a 24-hour alarm. Calendar apps control alarm behavior. No background push or email reminders.
- Google sign-in and live Firestore updates for verified, invited members. Project owners manage invitations; invitations grant access without sending email.
- Browser-local demo available before sign-in. Demo projects are not automatically uploaded or shared. Clear browser site data to reset the demo.
- Responsive layout, accessible labels, keyboard focus trapping, and Escape-to-close dialogs.

## Run locally

Use Node 24 (the repository's `.nvmrc`).

```sh
cd apps/GroupSync
npm ci
npm run dev
```

Public Firebase web configuration is checked in at `src/firebase-config.json`. It is an app identifier, not a server credential. Firestore rules protect project data. For a different Firebase project, copy `.env.example` to `.env.local` and fill all four `VITE_FIREBASE_*` values.

### Required console step for live collaboration

The Firebase project, web app, free-tier Firestore database, Hosting deployment, and security rules have been created. **Firebase Authentication still needs initialization in the console.** Its REST initialization endpoint requires billing; no billing was enabled.

1. Open https://console.firebase.google.com/project/groupsync-cs392/authentication and click **Get started**.
2. Under **Sign-in method**, enable **Google**, choose a project support email, and save.
3. Under **Settings → Authorized domains**, ensure `groupsync-cs392.web.app` and `groupsync-cs392.firebaseapp.com` are present. Add `localhost` for local sign-in testing.
4. Open the deployed app, sign in, and create a project. Invite teammates using the exact email shown by their Google account.

Until that step is complete, the deployed app supports the full local demo but live sign-in is unavailable. A real-user, multi-browser sign-in test remains pending this setup.

## Verification

```sh
npm run lint
npm test
npm run test:rules
npm run build
```

The rules suite requires Java 21+ and Firebase CLI (`npm install -g firebase-tools@15.31.0`). It uses the isolated `demo-groupsync` emulator project, never production. Tests cover custom plans, staged deadlines, invalid dates, short schedules and daylight saving boundaries, assignment distribution, progress, calendar escaping, reminders, verified member access, membership queries, owner-only invitations, atomic project creation, task validation, outsider denial, and immutable author-attributed events.

## Deployment

```sh
npm run build
firebase deploy --only firestore:rules,hosting --project groupsync-cs392
```

`.github/workflows/groupsync.yml` runs lint, unit tests, emulator rules tests, and the production build on relevant PRs and pushes. Main-branch changes deploy only after checks pass. Configure the `groupsync-production` GitHub environment for any desired reviewer protection.

### CI authentication

The workflow uses **keyless Workload Identity Federation**, avoiding service-account JSON keys. The identity pool, provider, deployment service account, and IAM bindings have been provisioned.

Configured resources:

- Workload identity pool: `projects/649256389631/locations/global/workloadIdentityPools/groupsync-github`
- OIDC provider: `github`, issuer `https://token.actions.githubusercontent.com`
- Map `google.subject = assertion.sub`, `attribute.repository = assertion.repository`.
- The provider requires repository ID `1424874079`, owner ID `151417971`, `assertion.ref == 'refs/heads/main'`, and immutable subject `repo:Mythventor@151417971/CS392_Team_Repository@1424874079:environment:groupsync-production`. Pull requests, other repositories, and other environments cannot use this provider. This repository uses GitHub's immutable OIDC subject format; a name-only subject condition will reject its tokens.
- Deployment service account: `groupsync-deploy@groupsync-cs392.iam.gserviceaccount.com`
- On that account, grant `roles/iam.workloadIdentityUser` to the principal set ending in `/attribute.repository/Mythventor/CS392_Team_Repository` for the above pool.
- Within **groupsync-cs392 only**, grant the service account `roles/firebasehosting.admin`, `roles/firebaserules.admin`, `roles/firebase.viewer`, and `roles/serviceusage.serviceUsageConsumer`.
- Enable `iam.googleapis.com`, `iamcredentials.googleapis.com`, and `sts.googleapis.com` as needed.

If authentication reports `invalid_target`, verify that the pool and provider above exist and are active, and that the workflow uses their exact resource name. A generated `gha-creds-*.json` file alone does not confirm that token exchange succeeded. Do not commit these temporary credential files.

## Optional future AI integration

`.env.example` includes unused **server-only** `AI_API_KEY` and `AI_MODEL` placeholders. There is no AI implementation, request, or AI key in the frontend. Do not use `VITE_` for an AI secret: Vite exposes those values to browsers. A future team implementation should keep credentials in a server secret manager, expose an authenticated endpoint, validate generated tasks, and let members review assignments before saving. The current app meets its task planning requirements without AI or an AI subscription. Replace or supplement `starterTasks()` in `src/model.js` through that future service.

## Data model and access

`projects/{id}` stores metadata, owner email, and member emails. Subcollections `tasks` and `events` hold task records and contributions. Verified members may manage tasks; only owners may update membership. Events cannot be modified or deleted by browser clients. Project deletion is denied. Unauthenticated and uninvited clients have no access. Client timestamps are for team coordination, not trusted audit or grading evidence.

No file uploads, paid services, AI, or notification backend are provisioned.
