# OTD frontend rebuild

This is a proposed implementation plan for the existing React web client and the Flutter Android and iOS client. Checkboxes describe acceptance tests still to run.

## First release acceptance scenario

For local Flutter development set OTD_API_BASE_URL using --dart-define. Include /api in the URL. The Android Studio emulator typically uses http://10.0.2.2:5000/api for a host API. A physical device needs a reachable server address. These settings take effect for Dio requests only. The mock repositories still need replacement.

Someone adds clothes on the web, plans a look on their phone, swaps the shoes and marks the look worn. The web session shows the exact combination and a single wear entry. Signing out and changing accounts hides the previous user's wardrobe immediately.

## Navigation and layout

| Destination | Phone | Desktop |
| --- | --- | --- |
| Today | Destination prompt, occasion chips, current outfit | Planner and outfit preview side by side |
| Closet | Two-column garment grid, camera or library | Filterable grid, multiple uploads, review panel |
| Saved | Favorites and wear history | Filter by occasion or date, inspect saved items |
| Profile | Style preferences, measurements, account | Same fields in grouped sections |

Keep styling adjustments next to the look. Preserve existing URLs and deep links to calendar, shopping, try-on and community during migration. Use the existing ivory, espresso and gold palette, with dark mode and visible keyboard focus. Use a text label alongside color to convey status.

## Delivery order

1. Establish baseline builds and tests. Add the missing iOS runner using the installed Flutter version. Check bundle ID, camera and photo permissions, signing and a real-device build on macOS. Preserve the existing Android identity.
2. Verify the Express routes in AI-FASHION-OTD/src/app.ts against the web client and Flutter. Configure the API origin per environment and use /api once. Verify registration, refresh, logout and account switching. Keep guest drafts separate and ask before importing device-only clothes into an account.
3. Connect the closet. Send an image to POST /api/wardrobe/recognize, map predictions to wardrobe categories, let the user correct them and save the garment through POST /api/wardrobe. Attach the image through POST /api/wardrobe/:id/image. Retry failed attachments using the saved ID. Support manual entry when recognition is unavailable.
4. Connect outfit planning. Have both clients consume the same server results. Require selected pieces, exclude avoided items, explain missing pieces and show only reasons supported by the inputs the ranking code actually uses. Preserve the user's swaps when saving.
5. Record a wear once. Agree on an idempotent server operation for history and item usage before enabling retries. Update recent looks, wear counts and analytics together. Keep favorites independent of wear history.
6. Connect secondary features once the core journey passes. Label simulated previews clearly and enable provider-dependent features only when those providers work.

## Regression checks for the first edits

| Client | Steps | Expected result |
| --- | --- | --- |
| Web | Add three pairs of shoes. Request the second pair by ID for a coffee outing. Cycle through three variations. | The requested shoes stay selected even when the occasion normally shifts the footwear choice. |
| Web | Avoid a garment by ID and request another variation. | The excluded ID is absent. An empty avoidance field excludes nothing. |
| Web | Require a specific jacket in hot weather. | The requested jacket remains available in the look. |
| Web | Remove all casual shoes and ask the stylist for a more casual look. | The reply explains the missing shoes and the existing footwear stays selected. |
| Flutter | Record the starting wear counts. Mark a fresh look worn from Today, then open the result for that same look and tap again. | One recent look and one increment per item. Repeat in the opposite order with a fresh look. |
| Flutter | Rapidly double tap while the first write is pending. | A second call for the same outfit cannot start a second write. |
| Flutter | Start logging a wear and select another outfit while the first write is pending. | The original outfit appears in history and the new selection stays active. |
| Flutter | Stop a write partway through and inspect counts after restart. | Check for partial updates. The local loop does not guarantee atomic writes. A server operation is still required. |

## Verification on each client

- [ ] Empty closet offers photo upload and manual entry.
- [ ] The same garment ID, category and photo appear after login on another device.
- [ ] A failed upload can be retried without duplicating the garment.
- [ ] Changing the outfit preserves required pieces and excludes avoided pieces.
- [ ] Saving a look and wearing it have distinct outcomes.
- [ ] Repeated taps and a network retry produce only one wear record.
- [ ] An expired session can recover without losing an edit.
- [ ] Switching accounts never shows the previous user's images or drafts.
- [ ] The flow works with large text, keyboard navigation on web and denied camera permission on mobile.
