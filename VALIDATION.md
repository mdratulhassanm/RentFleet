# RentFleet verification

## Local checks

- Node 22.24.0 built the client and parsed all 16 tracked JavaScript files.
- All 16 tests passed with MongoDB 7.0.14 running as a single-node replica set. No tests were skipped. The photo regression test exercises the frontend proxy, cache headers, conditional requests, replacement and deletion.
- Chromium loaded the customer page and owner dashboard at 320, 390, 768, 1024 and 1440 CSS pixels without document overflow. Four test vehicle photos decoded at each width.
- Browser checks covered admin vehicle search and reset, sorting, category filtering, saved vehicles across reloads, customer signup, reservation and cancellation.

## Reproduce the automated tests

Run `npm run build` in `client`. Run `npm ci` in `server`, set `MONGODB_TEST_URI` to a disposable replica set that permits creating test databases, and run `npm test` there. Without the variable, the integration tests skip.

## Release checks

Deploy the API before the client so the new photo metadata and company details are available. Existing images work without migration and use a five-minute browser cache. New uploads use versioned URLs. Availability data remains uncached.

Local timings exclude production network latency, serverless cold starts and Atlas region differences. Verify a cold visit, a reload and photo replacement after deployment. Production data was not used.
