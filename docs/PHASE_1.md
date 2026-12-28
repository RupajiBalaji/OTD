# OTD platform foundation

The first acceptance milestone is an Android debug APK, a successful web build and a reviewed iPhone simulator startup screenshot from the same commit.

## Local development

From the repository root run `node tool/sync-today.mjs --check`. Edit `shared/today.json` and run `node tool/sync-today.mjs` to update the checked-in Dart and TypeScript outputs together. Review both outputs before committing. The source covers Today. Other screens still use their existing themes.

Flutter owns Android and iOS screens. React owns the website. The shared file defines visual values and user-facing shortcuts. Each client maps those labels into its own planner vocabulary. Keep service URLs and tokens out of the shared file.

From `app`, run `flutter pub get`, `flutter analyze`, `flutter test` and `flutter build apk --debug`. From `web`, run `npm ci`, `npm run lint` and `npm run build`. The root Windows verification script also checks the backend and Python service.

## GitHub Actions

After the workflow files reach the default branch, open Actions, choose a workflow, select Run workflow and use the same revision for each check. The workflows are manual and use hosted runner minutes. No signing keys or production endpoints are configured.

| Workflow | What to inspect |
| --- | --- |
| OTD web and shared design | Shared design comparison, lint and production build |
| OTD Android debug build | Flutter analysis, tests and the otd-android-debug artifact |
| OTD iPhone simulator | Flutter analysis, tests, simulator build, startup process and otd-iphone-startup screenshot |

The simulator build uses the default demo session. Its startup check cannot prove the UI works or that any live service is reachable. Inspect the screenshot for a blank or error screen. Check the Today shortcuts on Android and iOS, verify camera denial leaves manual entry available, and verify web keyboard navigation separately.

## iOS project generation

Run `python3 tool/prepare_ios.py` from `app` on macOS with Flutter 3.47.7 available. The iOS workflow does this automatically. The script generates a temporary Flutter template and copies only its iOS directory into the app. An existing iOS directory is validated and left intact. The simulator uses the provisional bundle ID `com.otd.app`, OTD display name and camera and photo library usage descriptions.

To retain native changes, generate the project once, review and commit the iOS source files with Flutter's generated ignore rules. Keep build products, developer-specific settings and credentials out of Git. Until then, the generated project exists only for each build. Confirm the Apple bundle ID, signing team, app icons and distribution settings before TestFlight. No physical iPhone build is produced here.
