# GroupSync introduction website

[Live introduction](https://mythventor.github.io/CS392_Team_Repository/GroupSync_Ad/) · [GroupSync app](https://groupsync-cs392.web.app/) · [App source](../../apps/GroupSync/) · [Repository overview](../../README.md)

A buildless HTML/CSS/JavaScript landing page for GroupSync. It includes an actual screenshot of the application's local demo, a four-template plan preview, a contribution example, getting-started guidance, and FAQs. Sample people, project data, and relative dates are illustrative. The page never signs in, sends invitations, or reads/writes application data.

## Local preview

From the repository root:

```sh
python3 -m http.server 5174 --directory sites/groupsync
```

Open http://localhost:5174. Check all four plan buttons, FAQ disclosures, navigation, app links, keyboard operation, and desktop/phone layouts. The default software plan and all essential content remain available without JavaScript.

## Publishing

The shared [Pages workflow](../../.github/workflows/pages.yml) packages the public files in `GroupSync_Ad/` alongside Here! and Passdown. Source directory names do not change public URL capitalization. See [deployment documentation](../../docs/README.md).

The page uses local assets and system fonts. It loads no analytics, external fonts, app SDKs, or remote images. `workspace.jpg` was captured from the app's unauthenticated demo with sample data, not a user's live project. Replace it with a fresh demo screenshot when the UI changes. Its explicit caption distinguishes it from live data.
