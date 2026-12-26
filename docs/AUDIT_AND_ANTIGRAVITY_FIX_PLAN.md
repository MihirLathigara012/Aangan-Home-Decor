# Aangan Home Decor — Repository Audit & Antigravity Repair Plan

**Repository:** [MihirLathigara012/Aangan-Home-Decor](https://github.com/MihirLathigara012/Aangan-Home-Decor)  
**Reviewed branch:** `master`  
**Review type:** Static source review; not a runtime, penetration, or production-database audit.  
**Purpose:** Record the risks found in the reviewed implementation and provide a safe, test-driven execution brief for Antigravity.

> **Important:** Treat this document as an engineering review, not as proof that every issue is exploitable in the current deployment. Re-open the current source before changing anything. Verify each finding, its call path, configuration, and actual runtime behavior. Some risks depend on Render, GitHub Pages, environment variables, database contents, or external services.

---

## 1. Executive summary

The repository contains a React/Vite frontend, an Express/Mongoose backend, customer/seller/admin workflows, catalog and order management, a static-host simulation, and AI/room-design features.

The most consequential risks identified in the reviewed source are:

1. **Production bootstrap security:** database seeding appears to create a known-password administrator account automatically when the database is empty.
2. **Payment integrity:** non-COD orders appear to be marked paid after generating a random reference, without a demonstrated payment-provider verification step.
3. **Payout integrity:** seller payouts appear to be recorded as paid with a generated reference, without a demonstrated bank/payout-provider transfer confirmation.
4. **KYC privacy:** the entire uploads directory is served statically while KYC files are stored under that directory.
5. **Environment-mode ambiguity:** when `VITE_API_URL` is absent on a non-localhost host, the frontend selects a localStorage-backed static simulation.
6. **Data consistency:** order placement, cancellation, product creation, seller registration, and payout settlement involve multi-document writes without a demonstrated transaction boundary.
7. **Marketplace lifecycle gaps:** COD collection, returns, seller status transitions, seller approval, and product visibility need stronger invariants.
8. **Operational quality:** deployment workflows appear to compete for GitHub Pages; health checks may report success while MongoDB is unavailable; tests and documentation are insufficient.

**Release recommendation:** Do not use this implementation for real payments, seller payouts, or private KYC documents until the P0 findings are verified and resolved.

---

## 2. Severity definitions

- **P0 — Release blocker:** direct risk to administrator access, customer funds, seller funds, or highly sensitive personal documents.
- **P1 — High:** can corrupt business records, inventory, authorization boundaries, or important user workflows.
- **P2 — Medium:** correctness, reliability, scalability, or feature-integrity issue.
- **P3 — Quality:** documentation, maintainability, or release-process improvement.

Severity is a prioritization aid. Antigravity must validate the current code before implementing a fix.

---

## 3. Findings and required remediation

### P0 — Production seed may create a known-password administrator

**Reviewed locations:** `backend/src/db/seedDatabase.js`, `backend/src/server.js`.

The seed logic appears to hash a literal demo password (`Password@123`) and create an active admin account. Server startup calls the seed routine after a successful database connection.

**Risk:** A newly provisioned production database could receive a publicly documented administrator credential.

**Required remediation:**
- Never create demo users or a default administrator automatically in production.
- Make demo seeding an explicit development-only command.
- Create the initial administrator through a secure one-time bootstrap process.
- Require a unique secret/password and force rotation where appropriate.
- Check whether any deployed database already contains seeded demo accounts; do not silently delete production data.
- Add a test proving production startup refuses demo seeding.

### P0 — Payment is marked paid without demonstrated provider verification

**Reviewed location:** `backend/src/controllers/order.controller.js`.

The reviewed flow generates a random `gateway_ref` for non-COD methods and sets payment status to `paid`. No real provider order creation, signature verification, or verified webhook was established in the reviewed flow.

**Risk:** An order may be recorded as paid without money being collected.

**Required remediation:**
- Integrate a real payment provider only if the project has configured credentials and a provider account.
- Create payment intents/orders server-side.
- Verify provider signatures and transaction amount/currency on the server.
- Treat browser redirects and client-supplied success flags as untrusted.
- Implement signed webhook verification and idempotent event processing.
- Keep payment in `pending` until authoritative verification succeeds.
- If provider credentials/integration are not available, explicitly disable online payment methods or label them demo-only; never mark them paid.
- Implement refunds only after provider-confirmed refund results.

### P0 — Payout is recorded as paid without demonstrated money transfer

**Reviewed location:** `backend/src/controllers/admin.controller.js`.

The reviewed payout path appears to create a payout record with status `paid`, a generated reference, and a paid timestamp. No actual bank/payout provider transfer was established.

**Risk:** Seller portal and admin records may claim funds were transferred when no transfer occurred.

**Required remediation:**
- Integrate an actual payout provider only with valid credentials and verified beneficiary onboarding.
- Use states such as `pending`, `processing`, `paid`, `failed`, and `reversed`.
- Only mark `paid` after an authoritative provider result or verified webhook.
- Store the real provider transfer ID; never fabricate a UTR.
- Make settlement idempotent and transaction-safe.
- If no payout provider is configured, allow only a clearly labelled manual reconciliation workflow that requires a real external transfer reference and an authorized audit trail. Do not auto-generate a fake UTR.

### P0 — KYC documents may be publicly retrievable

**Reviewed locations:** `backend/src/app.js`, `backend/src/controllers/upload.controller.js`, `backend/src/models/SellerProfile.model.js`.

The application appears to expose the complete uploads directory using `express.static`, while upload folders include `kyc`.

**Risk:** KYC documents may be accessible without authentication if their URL is known.

**Required remediation:**
- Move KYC files outside the public static directory or into private object storage.
- Serve KYC files only through authenticated, role-checked endpoints or short-lived signed URLs.
- Verify that the requesting admin is authorized to review the relevant seller.
- Keep product images public only if intended; apply separate policies to room images and identity documents.
- Add integration tests proving unauthenticated requests cannot retrieve KYC files.
- Review existing deployed files and access logs; rotate/migrate exposed documents if needed.

### P0 — Static simulation can be selected silently in a deployed frontend

**Reviewed locations:** `frontend/src/api/client.js`, `frontend/src/api/staticHostStore.js`, `.github/workflows/deploy.yml`.

The frontend appears to enable static-host mode when `VITE_API_URL` is absent and the host is not localhost. Static mode stores application data in browser localStorage and includes demo identities/flows.

**Risk:** A misconfigured deployment can appear to be a working store while authentication, orders, payments, uploads, and admin functions are only local simulations.

**Required remediation:**
- Introduce explicit build modes such as `demo` and `production`.
- Make production builds fail when `VITE_API_URL` is missing or invalid.
- Never infer production/demo mode solely from hostname.
- Display an unmistakable demo banner in demo mode.
- Disable or clearly simulate payment, payout, KYC, and other sensitive operations in demo mode.
- Add CI checks for the production build configuration.

### P1 — JWT secret has a hardcoded fallback

**Reviewed location:** `backend/src/utils/apiHelpers.js`.

The helper appears to use a literal development secret when `JWT_SECRET` is absent.

**Risk:** A production deployment missing its secret can issue predictable JWTs.

**Required remediation:**
- Fail fast at startup in production if `JWT_SECRET` is missing or below the chosen strength policy.
- Keep development secrets out of production code paths.
- Add a test for missing production secret.
- Never log secret values.

### P1 — JWT and sensitive-field encryption key material are coupled

**Reviewed location:** `backend/src/utils/apiHelpers.js`.

The reviewed utility derives an AES key from the JWT secret. Confirm all encryption/decryption call sites and current data format before changing it.

**Risk:** JWT secret rotation may make existing encrypted seller banking data unreadable; key reuse increases blast radius.

**Required remediation:**
- Use a dedicated encryption key from a separate environment variable or managed secret store.
- Add key versioning and a safe migration/rotation plan.
- Preserve decryptability of existing records during migration.
- Add round-trip, invalid-key, and key-rotation tests.
- Do not overwrite or discard existing encrypted values.

### P1 — Multi-document order placement is not atomic

**Reviewed location:** `backend/src/controllers/order.controller.js`.

Stock decrements have a local rollback loop, but subsequent order, order-item, commission, payment, and cart writes are separate operations.

**Risk:** A failure halfway through can leave reduced stock, partial orders, missing commissions/payments, or an uncleared cart.

**Required remediation:**
- Use MongoDB sessions/transactions for database operations that must succeed together.
- Confirm the MongoDB deployment supports transactions.
- Ensure every participating model operation receives the same session.
- Design payment-provider calls outside the database transaction with an idempotent pending-payment/saga flow.
- Add failure-injection tests at each write boundary.

### P1 — Concurrent cancellation can restore inventory more than once

**Reviewed location:** `backend/src/controllers/order.controller.js`.

The reviewed cancellation flow reads `placed`, then saves `cancelled`, and later restores inventory. The state transition is not visibly an atomic conditional update.

**Risk:** Two simultaneous cancellation requests can both pass the initial check and both restore stock.

**Required remediation:**
- Perform a conditional state transition (`placed` → `cancelled`) atomically.
- Only the request that wins the transition may restore stock.
- Use a transaction for status, stock, commission, and payment-state changes.
- Add a concurrent-request integration test.

### P1 — COD payment and payout eligibility are not aligned

**Reviewed locations:** `backend/src/controllers/order.controller.js`, `backend/src/controllers/seller.controller.js`, `backend/src/controllers/admin.controller.js`.

The reviewed flow creates COD payment as pending. Delivery appears to confirm commission, while payout eligibility appears to use delivered items and confirmed commissions without a corresponding verified COD collection requirement.

**Risk:** Seller payout could become eligible before cash has actually been collected and reconciled.

**Required remediation:**
- Define an explicit COD collection/reconciliation operation.
- Record collector/actor, amount, timestamp, and evidence/reference.
- Require verified collection before COD commissions become payout-eligible.
- Reconcile partial collection, failed delivery, and cash remittance.

### P1 — Return handling is incomplete

**Reviewed location:** `backend/src/controllers/seller.controller.js`.

The reviewed `returned` path appears to cancel commission but does not establish a complete inventory, refund, return-inspection, and payout-reversal workflow.

**Risk:** Order, stock, commission, refund, and payout ledgers can disagree.

**Required remediation:**
- Define explicit return states and permitted transitions.
- Track return reason, evidence, receipt, inspection, and decision.
- Restore stock only after the applicable return inspection/policy.
- Refund through the payment provider and update records only after verification.
- Reverse or adjust commission/payouts safely.
- Add tests for partial and full returns.

### P1 — Seller fulfillment status transitions are not constrained

**Reviewed location:** `backend/src/controllers/seller.controller.js`.

The controller accepts status values but does not visibly enforce a transition graph.

**Risk:** Invalid transitions such as delivered → pending or returned → shipped may be possible.

**Required remediation:**
- Define a state machine and validate every transition.
- Enforce seller ownership for seller actions and a distinct admin authorization path.
- Require tracking data for shipment where applicable.
- Record actor and transition history.
- Add tests for allowed and forbidden transitions.

### P1 — Payout settlement can race and include the same commissions twice

**Reviewed location:** `backend/src/controllers/admin.controller.js`.

The reviewed flow appears to read unsettled commissions, create a payout, then update commission records with the payout ID. No atomic claim/transaction was established.

**Risk:** Concurrent admin requests may settle the same commission more than once.

**Required remediation:**
- Use a transaction and atomic claim/conditional update for eligible commissions.
- Add a unique/idempotency key for each settlement batch.
- Prevent a commission from belonging to multiple active/completed payouts.
- Add concurrent payout tests.

### P1 — Upload content and destination authorization need validation

**Reviewed locations:** `backend/src/controllers/upload.controller.js`, upload routes.

The reviewed Multer configuration limits file size but does not show content-signature validation. The route appears to require authentication without folder-specific authorization.

**Risk:** Incorrect file types may be stored, and users may upload into folders outside their intended role.

**Required remediation:**
- Validate extension, MIME type, and file signature; do not trust the client filename or MIME header alone.
- Use distinct policies for room images, product images, and KYC.
- Enforce role and ownership checks for each upload destination.
- Add per-user quotas, throttling, abandoned-upload cleanup, and safe filenames.
- Keep private files outside public static hosting.

### P1 — Seller banking changes may not trigger renewed verification

**Reviewed locations:** `backend/src/controllers/seller.controller.js`, `backend/src/models/SellerProfile.model.js`.

The reviewed update path appears to allow banking/KYC fields to change without automatically resetting approval status.

**Risk:** A previously approved seller may change payout destination without re-verification.

**Required remediation:**
- Require re-verification for bank account, IFSC, GST, and identity-document changes.
- Suspend payout eligibility while sensitive changes are pending.
- Add immutable audit history and notification.
- Never return decrypted bank data to the browser unless strictly required.

### P1 — Seller rejection may not remove their approved products from public catalog

**Reviewed locations:** `backend/src/controllers/admin.controller.js`, `backend/src/controllers/catalog.controller.js`.

The public catalog appears to filter product status but may not also verify seller approval status.

**Risk:** A rejected seller's already-approved products could remain publicly visible.

**Required remediation:**
- Enforce seller approval in the public catalog query, or reliably suspend products when seller approval is revoked.
- Revalidate seller status during checkout.
- Add regression tests for seller rejection and reapproval.

### P1 — Admin fulfillment authorization may not work as intended

**Reviewed locations:** `backend/src/routes/seller.routes.js`, `backend/src/controllers/seller.controller.js`.

The route appears to permit admin and seller roles, but the controller scopes the record lookup through `req.sellerProfile`. An admin may not have a seller profile.

**Required remediation:**
- Separate seller-owned and admin-authorized controller paths.
- Ensure admins can act only through explicit admin authorization and audit logging.
- Ensure sellers can only access their own order items.

### P1 — Health check may report success while MongoDB is unavailable

**Reviewed locations:** `backend/src/controllers/health.controller.js`, `backend/src/config/db.js`, `backend/src/server.js`, `render.yaml`.

The health endpoint appears to return HTTP 200 with database status in the body. Production DB configuration failure may allow the HTTP server to start.

**Required remediation:**
- Separate liveness from readiness.
- Readiness must return non-success when required database connectivity is unavailable.
- Decide whether production should fail startup if MongoDB is not configured.
- Ensure Render health checks target readiness.

### P1 — Admin overview metrics use a limited recent-orders query

**Reviewed location:** `backend/src/controllers/admin.controller.js`.

The reviewed query limits orders to 100, while GMV and order count are calculated from the returned list.

**Risk:** Dashboard values labelled as totals become incorrect after more than 100 orders.

**Required remediation:**
- Compute totals through aggregation over the full intended date range.
- Keep recent-order tables separately paginated.
- Label date range and metric definitions clearly.
- Add a test with more than 100 orders.

### P2 — Product search constructs an unescaped regular expression

**Reviewed location:** `backend/src/controllers/catalog.controller.js`.

The reviewed code uses `new RegExp(q.trim(), 'i')`.

**Risk:** User-supplied regex syntax can cause unexpected matching, invalid-pattern errors, or expensive queries.

**Required remediation:**
- Escape literal search input.
- Enforce a maximum query length.
- Use indexed text/search strategy where appropriate.
- Add tests for special characters and long queries.

### P2 — Catalog listing is not paginated

**Reviewed location:** `backend/src/controllers/catalog.controller.js`.

The reviewed listing fetches all matching products and enriches them.

**Risk:** Response size and database work grow with catalog size.

**Required remediation:**
- Add cursor or page-based pagination.
- Add appropriate indexes and projections.
- Avoid N+1 enrichment queries where aggregation/population can be used safely.
- Preserve existing filters and sort order.

### P2 — Product and variant creation can leave partial records

**Reviewed location:** `backend/src/controllers/catalog.controller.js`.

Product, images, and variants appear to be written sequentially.

**Required remediation:**
- Validate all inputs/references before writing.
- Use a transaction for product, image, and variant records.
- Add failure-injection tests.

### P2 — Cart accepts variants without checking product/seller visibility

**Reviewed location:** `backend/src/controllers/cart.controller.js`.

The add-to-cart path checks variant existence and stock but does not visibly validate that its product is approved and its seller is eligible.

**Required remediation:**
- Validate product and seller status when adding to cart.
- Revalidate all items at checkout.
- Return actionable errors for stale/unavailable cart entries.

### P2 — Guest cart synchronization can discard failed items

**Reviewed location:** `frontend/src/context/StoreContext.jsx`.

The reviewed synchronization loop appears to skip failed items and then remove the complete guest-cart key.

**Risk:** Items that fail to synchronize can disappear from the user's cart.

**Required remediation:**
- Remove only successfully synchronized items.
- Preserve failed items locally.
- Show a clear partial-sync message and retry option.
- Add tests for mixed success/failure.

### P2 — Cart API failures are represented as an empty cart

**Reviewed location:** `frontend/src/context/StoreContext.jsx`.

The reviewed error path appears to clear cart state on a fetch failure.

**Risk:** A temporary backend/network error can look like a genuinely empty cart.

**Required remediation:**
- Preserve last-known cart state.
- Represent loading, empty, and error states separately.
- Provide retry behavior.

### P2 — Static-mode non-image upload is only a URL simulation

**Reviewed location:** `frontend/src/api/client.js`.

The reviewed static path appears to return an uploads URL for non-image files without uploading their bytes.

**Risk:** A KYC PDF may appear uploaded when it does not exist.

**Required remediation:**
- Disable unsupported uploads in demo mode or clearly label them simulated.
- Never report a private document as submitted unless the backend confirms durable storage.

### P2 — Wishlist persistence is browser-local

**Reviewed location:** `frontend/src/context/StoreContext.jsx`.

Wishlist IDs appear to be stored in localStorage rather than synchronized to an authenticated account.

**Risk:** Shared-browser users can see each other's wishlist, and data does not follow the account across devices.

**Required remediation:**
- Namespace guest wishlist storage.
- Add authenticated wishlist persistence if cross-device behavior is intended.
- Merge guest wishlist safely on login.

### P2 — AI room-design generation appears to use preset images

**Reviewed location:** `backend/src/controllers/ai.controller.js`.

The reviewed generation path selects an image from a predefined style-image map and records a fixed cost. No real image-generation provider call was established.

**Risk:** The UI may represent a preset image as a personalized generated result.

**Required remediation:**
- If a provider is configured, implement a real image-to-image generation workflow and persist provider job/output metadata.
- Otherwise label the feature as a demo/preset preview and do not claim a generated transformation.
- Record actual provider costs only; otherwise store a clearly named simulation field.

### P2 — AI chat appears to be keyword-based product matching

**Reviewed location:** `backend/src/controllers/ai.controller.js`.

The reviewed chat implementation appears to tokenize/search product text and return a fixed response template rather than use an LLM.

**Required remediation:**
- Either integrate a configured model with grounded catalog retrieval and safe tool boundaries, or label the feature as a rule-based assistant.
- Do not claim capabilities the implementation does not provide.

### P2 — AI project ownership is not verified for message creation

**Reviewed location:** `backend/src/controllers/ai.controller.js`.

The reviewed message path validates the project ID format but does not visibly verify that the project belongs to the authenticated user.

**Required remediation:**
- Query the project using both its ID and authenticated owner ID.
- Reject cross-user project references.
- Add an authorization test.

### P2 — AI design items need product and stock validation

**Reviewed location:** `backend/src/controllers/ai.controller.js`.

The reviewed design-item path checks the variant but does not visibly validate the product's approval, seller eligibility, or available stock.

**Required remediation:**
- Validate variant, product, seller, and quantity.
- Revalidate again when moving design items to cart/checkout.

### P2 — Login route needs abuse protection

**Reviewed locations:** `backend/src/routes/auth.routes.js`, `backend/src/controllers/auth.controller.js`.

No explicit login rate limiter was identified in the reviewed route/controller path. Verify middleware and deployment-level protections before concluding it is absent.

**Required remediation:**
- Add IP/account-aware throttling, monitoring, and safe progressive delays.
- Do not enable permanent account lockout that can be abused for denial of service.
- Test rate-limit behavior.

### P2 — Password policy is weak

**Reviewed location:** `backend/src/controllers/auth.controller.js`.

The reviewed registration logic accepts passwords with six characters.

**Required remediation:**
- Adopt a stronger minimum length and common-password checks.
- Support long passphrases.
- Add password-reset and credential-change protections.
- Consider MFA for administrators.

### P2 — Seller registration can leave an orphan user

**Reviewed location:** `backend/src/controllers/auth.controller.js`.

The user record appears to be created before seller-profile creation. A profile creation failure can leave a user without the intended seller profile.

**Required remediation:**
- Use a transaction for user and seller-profile creation.
- Add tests for duplicate GST and invalid seller-profile data.

### P2 — Admin overview loads unbounded collections

**Reviewed location:** `backend/src/controllers/admin.controller.js`.

Users, sellers, products, order items, payments, payouts, and commissions appear to be loaded without consistent pagination.

**Required remediation:**
- Separate aggregate metrics from paginated tables.
- Add query limits, projections, indexes, and date filters.
- Test with realistic dataset sizes.

### P2 — Deployment workflows may compete for GitHub Pages

**Reviewed locations:** `.github/workflows/deploy.yml`, `.github/workflows/jekyll-gh-pages.yml`.

Both workflows appear to deploy on pushes to `master` and use the Pages concurrency group.

**Required remediation:**
- Determine which workflow is intended.
- Remove or disable the obsolete workflow.
- Ensure a single workflow builds and deploys the Vite frontend.
- Add lint/test/build gates.

### P2 — CI does not visibly run lint/tests

**Reviewed locations:** `.github/workflows/deploy.yml`, `frontend/package.json`, `backend/package.json`.

The frontend defines a lint script, but the reviewed deployment workflow appears to run install/build without lint. No automated test suite was identified in the reviewed tree/configuration.

**Required remediation:**
- Add frontend lint, backend tests, frontend tests, and production builds to CI.
- Use `npm ci` where lockfiles are committed.
- Pin a supported Node version.
- Do not deploy when required checks fail.

### P3 — README is insufficient

**Reviewed location:** `README.md`.

The README contains only a project heading.

**Required remediation:**
- Document architecture, setup, environment variables, scripts, database setup, demo mode, production mode, deployment, tests, and security notes.
- Never commit actual secrets.

### P3 — No automated regression suite was identified

**Reviewed repository tree and package scripts.**

**Required remediation:**
- Add unit, integration, and frontend smoke tests.
- Prioritize authorization, payment, payout, inventory, KYC privacy, returns, and concurrent requests.
- Add test fixtures and deterministic seed data for test environments only.

---

## 4. Recommended implementation order

### Phase 0 — Contain release-blocking risks
1. Prevent production demo seeding and remove known default admin credentials from production flows.
2. Disable fake online payment success.
3. Disable fake payout success.
4. Make KYC documents private.
5. Make production builds fail when backend configuration is missing.
6. Rotate any secrets that may have been exposed; inspect deployed demo accounts and existing KYC URLs.

### Phase 1 — Secure the backend
1. Enforce required production secrets at startup.
2. Separate JWT and data-encryption keys with a migration plan.
3. Add login and upload rate limits.
4. Validate uploads by content and role.
5. Audit every protected route for ownership checks.
6. Add seller re-verification for sensitive profile changes.

### Phase 2 — Repair business invariants
1. Add transaction-safe order creation and cancellation.
2. Add real payment verification or disable online payment.
3. Add COD collection reconciliation.
4. Add complete return/refund handling.
5. Add seller fulfillment state machine.
6. Make payouts idempotent and provider-confirmed.
7. Enforce seller approval in catalog and checkout.

### Phase 3 — Repair frontend and AI honesty
1. Preserve failed guest-cart items.
2. Separate cart error from empty state.
3. Make static demo mode explicit.
4. Clearly label AI preset/keyword behavior or integrate actual providers.
5. Validate AI project ownership and product eligibility.

### Phase 4 — Reliability and delivery
1. Correct admin aggregation metrics.
2. Add pagination and indexes.
3. Fix health/readiness checks.
4. Keep one Pages deployment workflow.
5. Add tests and CI gates.
6. Complete README and operational documentation.

---

## 5. Antigravity execution prompt

Copy the complete prompt below into Antigravity with the repository opened as the active workspace.

---

# ANTIGRAVITY MASTER PROMPT — AUDIT, FIX, TEST, AND HARDEN AANGAN HOME DECOR

You are acting as a senior full-stack engineer, application-security engineer, database engineer, and QA lead.

You have direct access to the repository:

`MihirLathigara012/Aangan-Home-Decor`

Your task is to inspect the **actual current repository**, verify the findings in this document, implement the necessary fixes directly in the working repository, and prove the fixes with tests.

This is not a request for a superficial code review or a list of suggestions. Make the code changes, add tests, run the checks, and report exactly what was changed.

## A. Non-negotiable working rules

1. Start by inspecting the complete repository tree, package files, lockfiles, environment examples, deployment configuration, frontend routes/components, backend routes/controllers/models/middleware, and existing tests.
2. Read the current source before editing. This report is a lead list, not unquestionable truth. If a finding is already fixed, obsolete, or contradicted by the current code, do not regress it. Record the evidence.
3. Do not guess the intended business rules. Where payment, return, COD, or payout policy is ambiguous, implement the safest non-financial behavior and document the decision. Do not fabricate provider credentials or claim a transfer/payment occurred.
4. Preserve the existing visual identity, responsive layouts, user journeys, and working functionality. Avoid unnecessary redesigns or framework migrations.
5. Do not replace working features with placeholders just to make tests pass.
6. Never commit secrets, private keys, real customer data, real KYC documents, or production database dumps.
7. Never print secrets in logs or reports. Redact values from environment diagnostics.
8. Do not run destructive database operations against a production or shared database. Use isolated test databases.
9. Do not delete existing data, migrations, uploads, or user records as a shortcut.
10. Prefer small, coherent commits/changes. Keep the working tree understandable.
11. If external payment, payout, storage, or AI provider credentials are unavailable, build a safe adapter/configuration boundary and disable the real-money operation. Do not simulate success in production.
12. Do not merge or push to `master` unless explicitly requested. Work on a dedicated feature branch and prepare a clear summary of changed files.
13. If a change requires a manual provider/dashboard configuration, document the exact environment variable names and setup steps without inventing values.
14. Do not report a test as passing unless you actually ran it and observed a successful exit status.

## B. First stage — establish a trustworthy baseline

Before editing:

1. Inspect the full repository tree.
2. Read:
   - root README and package files;
   - frontend and backend package manifests and lockfiles;
   - `render.yaml`;
   - all GitHub Actions workflows;
   - `backend/.env.example`;
   - server bootstrap, database connection, seed scripts;
   - authentication middleware and route authorization;
   - all models and schema hooks;
   - order, payment, payout, seller, catalog, cart, upload, admin, and AI controllers;
   - frontend API client, static store, context/state, checkout, account, seller, admin, and AI/visualizer pages.
3. Identify all existing test, lint, build, and type-check scripts.
4. Run existing checks before editing, if they can run safely.
5. Record baseline failures separately from newly introduced failures.
6. Confirm the actual default branch and current branch. Do not assume the audit report's branch is still current.

Create a concise internal implementation checklist and work through it systematically.

## C. P0 — remove unsafe production bootstrap and demo credentials

Inspect the database seeding path.

Implement all of the following:

- Demo seeding must never execute automatically in production.
- Demo seed command must require an explicit development/test environment.
- Production startup must not create an administrator with a known password.
- Implement a secure first-admin bootstrap mechanism, preferably a one-time CLI command or a controlled setup procedure.
- Require a unique password supplied through a secure interactive/environment mechanism; never store a default password in source.
- Ensure the bootstrap cannot be replayed to create or reset an administrator after initial setup.
- Add tests proving production seeding is refused.
- Search the entire repository, including frontend static seed data, for demo credentials and clearly document which credentials are demo-only.
- Do not delete existing production users. Provide a safe remediation/migration note for any deployed database that may already contain a seeded admin.

## D. P0 — eliminate false payment success

Inspect all payment-related models, controllers, routes, frontend code, and status transitions.

Implement a provider-agnostic payment service boundary. If a real payment provider is already configured, complete its server-side integration. If not:

- Disable or clearly mark UPI/card/netbanking as unavailable/demo-only in production.
- Never set payment to `paid` based on a client request, random reference, redirect parameter, or locally generated ID.
- Create payments in `pending` state.
- Verify provider transaction ID, signature, amount, currency, order association, and final status server-side.
- Verify webhook signatures and make webhook handling idempotent.
- Reject duplicate webhook processing.
- Do not trust frontend totals; calculate all amounts on the server.
- Ensure failed, cancelled, pending, paid, partially refunded, and refunded states are explicit and validated.
- Implement refund status only after authoritative provider confirmation.
- Ensure order fulfillment and payout eligibility use verified payment state.
- Do not add fake gateway references or fake success responses.

Add tests for:
- client attempts to mark payment paid;
- invalid signature;
- amount mismatch;
- wrong order association;
- duplicate webhook;
- webhook replay;
- provider timeout;
- failed payment;
- refund failure and refund success.

## E. P0 — eliminate fake seller payout success

Inspect payout models, settlement controller, admin UI, commission calculations, and seller dashboard.

Implement:

- An explicit payout service/adapter.
- A safe state machine: pending → processing → paid/failed, with reversal handling where supported.
- Only provider-confirmed transfers can become paid.
- Never generate fake UTR/bank references.
- If no provider exists, use a clearly labelled manual reconciliation flow requiring an actual external transfer reference and an authorized admin action.
- Prevent two settlement requests from including the same commission.
- Use MongoDB transaction/atomic claims and idempotency keys.
- Record the actor, amount, currency, commission IDs, external reference, timestamps, and failure details.
- Validate seller banking details and re-verification state before payout.
- Do not expose decrypted bank data to the frontend.
- Ensure COD commissions are not payout-eligible until collection is verified.
- Ensure returned/refunded items are excluded or adjusted according to explicit business rules.

Add tests for concurrent payout attempts, duplicate requests, failed transfers, COD not collected, returned items, and already-paid commissions.

## F. P0 — protect KYC and private uploads

Inspect every upload route, middleware, static path, storage adapter, and frontend upload call.

Implement:

- KYC files must not be served through the public `/uploads` static directory.
- Store private files outside the public directory or in private object storage.
- Add authenticated KYC download/review endpoint with role and seller-level authorization.
- Keep public product imagery separate from private documents.
- Validate actual file signatures, MIME type, allowed extensions, size, and content.
- Do not trust original filename or browser-provided content type.
- Generate safe random storage keys.
- Add upload rate limits and reasonable quotas.
- Restrict folder access by role and resource ownership.
- Add cleanup for abandoned/failed uploads.
- Do not return a private KYC URL that bypasses authorization.
- Ensure existing public upload behavior for intended public assets still works.

Add tests proving:
- anonymous users cannot fetch KYC;
- customers cannot upload KYC on behalf of arbitrary sellers;
- sellers cannot access another seller's KYC;
- unsupported file content is rejected;
- oversize files are rejected;
- public product images remain accessible if intended.

Document a migration plan for any KYC documents already stored in public uploads. Do not silently delete them.

## G. P0/P1 — make deployment mode explicit

Inspect GitHub Pages, Render, Vite config, environment variables, and static-host store.

Implement:

- Explicit `demo` and `production` build/runtime configuration.
- Production frontend build must fail if `VITE_API_URL` is missing or malformed.
- Do not select demo mode merely because the hostname is not localhost.
- Show a visible demo banner in demo mode.
- Disable real payment, payout, KYC submission, and other sensitive operations in demo mode, or label them unmistakably as simulated.
- Never store sensitive production data or security credentials in localStorage.
- Do not silently route production requests into a localStorage-backed fake API.
- Ensure production API URL and CORS configuration are consistent.
- Document required Render and GitHub repository variables.

Add CI validation for production configuration without exposing secret values.

## H. P1 — authentication and cryptographic key management

Inspect all auth routes, JWT helpers, encryption helpers, password reset/change flows, and middleware.

Implement:

- Production startup must fail if JWT secret is missing/weak.
- Remove hardcoded JWT fallback from production execution.
- Use a separate encryption key for sensitive seller data.
- Add key versioning and safe decryption/migration of existing encrypted values.
- Do not rotate encryption keys by simply replacing the old value.
- Add login rate limiting with IP/account-aware protections.
- Keep responses generic enough to avoid account enumeration where practical.
- Strengthen password policy and common-password protections.
- Consider MFA or an additional strong-authentication requirement for admins.
- Ensure blocked users and pending/rejected sellers follow explicit access policies.
- Audit all route authorization and resource ownership checks.

Add tests for missing production secrets, invalid tokens, expired tokens, role escalation, account blocking, brute-force throttling, and seller/customer/admin boundaries.

## I. P1 — transactional data consistency

Inspect the MongoDB topology and transaction support before implementing transactions.

Use sessions and transactions for multi-document operations where atomicity is required:

- user + seller profile registration;
- product + images + variants;
- order + order items + commissions + payment + cart clearing;
- cancellation + inventory restoration + commission adjustment;
- return/refund state changes;
- payout settlement and commission assignment.

Requirements:

- Pass the same session to every operation in a transaction.
- Use conditional updates for state transitions.
- Make retryable operations idempotent.
- Avoid external provider network calls inside long-running MongoDB transactions.
- Use pending states/outbox or saga-style orchestration where external side effects are involved.
- Ensure rollback leaves no partial records or incorrect stock.
- Add concurrency tests for checkout, cancellation, and payout.

If the configured MongoDB environment does not support transactions, fail safely and document the required deployment topology. Do not silently fall back to unsafe multi-write behavior.

## J. P1 — implement explicit order, COD, return, and fulfillment state machines

Define and document valid state transitions.

At minimum:

- Order state and order-item state must have clear responsibilities.
- Seller actions must be scoped to the seller's own order items.
- Admin actions must use explicit admin authorization and audit logging.
- Reject invalid transitions.
- A delivered item must not return to pending.
- A returned item must not be shipped again without a new authorized process.
- A parent order must not become completed merely because all items are delivered or returned; define fully returned and partially returned outcomes.
- COD collection must be a separate verified operation.
- Payout eligibility must require verified funds and no disqualifying return/refund.
- Review creation must require a delivered item belonging to the authenticated customer.
- Inventory restoration must happen exactly once and only under the correct return/cancellation policy.

Add transition-table tests for every allowed and rejected transition.

## K. P1 — seller governance and catalog integrity

Implement:

- Public product visibility requires approved product AND eligible/approved seller.
- Checkout revalidates product and seller eligibility.
- Sensitive seller profile changes trigger re-verification.
- Pending/rejected sellers cannot publish or modify public products.
- Product content changes that require moderation must reset approval or create a new revision.
- Validate category and seller references exist and are authorized.
- Admin actions must be audited.
- Seller cannot mutate another seller's products, order items, payouts, profile, or documents.

Add seller-isolation and product-visibility integration tests.

## L. P2 — catalog and cart reliability

Implement:

- Escape user search text before building regular expressions, or use a suitable indexed search strategy.
- Limit query length and validate filters.
- Add cursor/page pagination to catalog endpoints.
- Avoid unbounded collection reads.
- Optimize enrichment queries and add appropriate indexes.
- Reject unavailable products/variants at add-to-cart time.
- Revalidate stock at checkout.
- Preserve failed guest-cart items during login synchronization.
- Remove only successfully synchronized guest items.
- Keep cart state on network error; show error and retry rather than clearing it.
- Namespace guest wishlist/cart data safely and merge account data predictably.

Add tests for special-character searches, pagination, stale variants, stock changes, partial guest-cart sync, and network failures.

## M. P2 — AI and room-design feature honesty and security

Inspect the full AI workflow and its UI labels.

- If image generation uses preset images only, label it as a demo/preset preview.
- If real image generation is intended, integrate a configured provider with secure server-side credentials, timeouts, quotas, job state, and output validation.
- Never record fabricated provider costs.
- If chat is keyword matching, label it as rule-based; if integrating an LLM, ground product claims in catalog data.
- Verify ownership of every design project before reading/writing messages or design items.
- Validate product approval, seller eligibility, and stock when adding products to a design.
- Add rate limits and cost controls to expensive AI endpoints.
- Do not expose API keys in frontend bundles.

Add tests for project ownership, invalid product references, provider failures, and demo-mode behavior.

## N. P2 — admin reporting and performance

- Calculate GMV/order counts with database aggregation over the full intended period, not a recent-orders list limit.
- Clearly define whether GMV excludes cancelled, refunded, or partially refunded orders.
- Separate aggregate metrics from paginated data tables.
- Paginate users, sellers, products, orders, payouts, and commissions.
- Use projections and indexes.
- Ensure dashboard payout liabilities reconcile with actual payout eligibility.
- Add tests with more than 100 orders and mixed payment/return statuses.

## O. P2/P3 — deployment, health, CI, and documentation

Implement:

- One authoritative GitHub Pages workflow for the Vite frontend; remove/disable obsolete conflicting Jekyll deployment if confirmed unused.
- Use `npm ci` where lockfiles exist.
- Pin a supported Node version consistently.
- Run frontend lint, backend tests, frontend tests, and production build before deployment.
- Separate liveness and readiness endpoints.
- Readiness must fail when MongoDB is unavailable.
- Configure Render health check to use readiness.
- Verify persistence strategy for uploaded files; use durable object storage or an explicitly configured persistent disk.
- Write a complete README covering setup, environment variables, demo vs production, database, scripts, tests, deployment, and operational caveats.
- Add `.env.example` entries for new variables, with placeholders only.

## P. Test strategy and definition of done

Create/extend tests using the project's existing test framework where practical. If no test framework exists, select a minimal compatible framework and explain the choice.

Required test categories:

1. Unit tests for validators, money calculations, status transitions, encryption, and payment/payout state machines.
2. Backend integration tests with an isolated test database.
3. Authorization tests for customer/seller/admin boundaries.
4. Concurrency tests for checkout, cancellation, and payout.
5. Upload privacy and content-validation tests.
6. Frontend tests for checkout, cart error handling, guest sync, and demo-mode labels.
7. Build/lint checks.
8. Deployment configuration validation.

Definition of done:

- No production default admin credentials.
- No production payment marked paid without provider verification.
- No payout marked paid without provider confirmation or documented verified manual reconciliation.
- No unauthenticated access to KYC.
- No silent production fallback to localStorage simulation.
- No duplicate inventory restoration or payout settlement under concurrent requests.
- No COD payout before verified collection.
- No invalid order/return state transitions.
- Seller/customer/admin authorization tests pass.
- Admin metrics use correct full-range aggregation.
- Frontend and backend checks pass.
- README and environment examples are updated.
- Every unresolved external dependency or manual setup is explicitly documented.

## Q. Execution and reporting requirements

Work in phases. Do not stop after producing a plan.

After each phase:
1. Summarize the files changed.
2. Explain the security/business invariant now enforced.
3. Run the relevant tests.
4. Record exact commands and results.
5. Identify any blocked item and why it is blocked.

At completion, produce:

- A table of findings: verified, fixed, not reproducible, or blocked.
- A list of changed files.
- Database migration/backfill steps, if any.
- New environment variables and provider configuration steps.
- Test/build/lint results with exact command names.
- Remaining risks and manual actions.
- Any intentionally disabled features because credentials/providers are unavailable.

Do not claim the application is production-ready if payment, payout, private storage, or critical tests remain incomplete.

**Start now by inspecting the repository and validating the P0 findings. Then implement the fixes directly in the active workspace, in the priority order above.**

---

## 6. Final verification checklist

Before considering this repair effort complete:

- [ ] Production seed cannot create a known-password admin.
- [ ] Existing deployed demo credentials have been reviewed and rotated/disabled safely.
- [ ] Online payment cannot become paid without provider verification.
- [ ] Refund cannot become completed without provider confirmation.
- [ ] Payout cannot become paid with a fabricated reference.
- [ ] Duplicate payout settlement is prevented.
- [ ] COD collection is verified before payout eligibility.
- [ ] KYC is private and access-controlled.
- [ ] Upload content and folder permissions are validated.
- [ ] Production frontend cannot silently use static simulation.
- [ ] JWT and encryption secrets are separate and safely rotatable.
- [ ] Order placement/cancellation are transaction-safe.
- [ ] Returns and fulfillment transitions are valid.
- [ ] Seller approval controls public catalog visibility.
- [ ] Guest cart failures do not lose items.
- [ ] AI behavior is accurately labelled or genuinely integrated.
- [ ] Admin metrics are correct beyond the latest 100 orders.
- [ ] Readiness check fails when MongoDB is unavailable.
- [ ] Only one intended GitHub Pages workflow deploys.
- [ ] Lint, tests, and production builds pass.
- [ ] README and environment documentation are complete.

---

**End of document.**
