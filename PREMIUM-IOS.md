# Christmas Box Premium (iOS)

All 32 original and 20 seasonal games in 1.0 (5) remain free. Two additional Premium decks contain 24 original, family-friendly prompts (English/Turkish). The two plans unlock identical content.

## Catalog and product integration

- Base storefront: United States. Monthly: \$4.99. Annual: \$24.99. App Store Connect owns prices and territory availability; the app only displays the current StoreKit storefront price. Do not publish a price until it is confirmed in the catalog.
- One auto-renewable subscription group, same service level for both plans. Match type, exact period (one month / one year), and identifiers in `ios/App/App/Info.plist`:
  - `com.ugurbilgin.christmasbox.premium.monthly`
  - `com.ugurbilgin.christmasbox.premium.annual`
- Users can restore purchases and open Apple's subscription manager from the in-app Premium screen. The app does not ask for card details, trust local storage for entitlement, or unlock on pending/unverified results. StoreKit 2's verified current entitlements cover renewal/grace/revocation; no server is necessary for the bundled bonus decks.
- Local app assets do not themselves establish ongoing subscription value. Prepare and maintain meaningful future content updates before enabling paid distribution. No release interval is advertised.
- For the first subscriptions, add both products to a reviewed app-version submission after test coverage below. Do not submit or make plans publicly purchasable based on web mocks alone.

## Validation before review

1. Compile the app with supported Xcode and run the signed TestFlight build on a physical iPhone with Apple's Sandbox environment. Confirm the exact bundle/products, and both plan prices in the US and a secondary storefront (e.g. Türkiye). Test a missing product/store timeout; paid UI must not invent prices.
2. With sandbox purchases, verify fresh monthly and yearly purchase in separate accounts, cancellation, Ask to Buy/pending, renewal, expiration, refund/revocation, and restore on a second device. Verify pass/fail of Premium access on relaunch/foreground/offline resume, including signed grace. Confirm the same subscription unlocks both packs and existing games never depend on payment.
3. Confirm privacy/terms applicability and support URL, and test Apple subscription settings + all privacy/terms links from device. Add real paywall screenshots to subscription review metadata.

Web UI integration test (uses an injected bridge only in tests):
`CHRISTMAS_DOM_MODULE=/absolute/path/to/happy-dom/lib/index.js node scripts/test-premium-dom.mjs`
