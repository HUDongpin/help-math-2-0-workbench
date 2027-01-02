# Moving the elementary Brotli pack out of Git

The source profiles and `deployment/current-js-controlled-preview-v2/manifest.json`
stay in Git. Each object is named `<sha256>.br` using the SHA-256 of its **decoded**
bytes. Each hash has one permitted Brotli representation, pinned by
`compressedSha256` and `compressedBytes`. A change to the compression settings
requires a separate prefix if any old key would receive different bytes.

The default reader still uses the checked-in `blobs/` directory. The web
prebuild, CI asset preparation and opening tests share the reader. The
single historical CI-only fixture remains local. No reader changes
publication, acceptance or allowed asset paths. The candidate and postflight
workflows omit the entire `blobs/` directory in their sparse checkouts.
Those jobs compare the deployed responses against the checked-in manifest.
The site build and asset verification jobs still need the actual bytes.

## Offline copy and verification

Use Node 24 from the repository root. Start with both overrides unset. Choose
an absolute path with an existing parent outside the checkout. The export
creates a new directory and refuses to overwrite existing files.

```sh
node scripts/controlled-current-js-assets.mjs --export-blobs /absolute/path/to/new-pack
export CURRENT_JS_BLOB_DIRECTORY=/absolute/path/to/new-pack
node scripts/controlled-current-js-assets.mjs --check
node scripts/prepare-site-ci-assets.mjs
node scripts/controlled-current-js-assets.mjs --materialize
node --import tsx --test packages/demos/tests/intro-{title,layers}.test.ts
```

The check validates the ordered membership against all three profiles and
recomputes counts. It reads each distinct object once, checks its compressed
length and hash, limits decoding to the expected size and checks the decoded
length and hash before any use. A failed export leaves a partial directory.
Use a fresh destination for a retry. Keep the verified copy outside every
checkout and deployment upload.

## Storage cutover and rollback

1. Choose an authorized, durable read-only origin accessible from each build
   environment. Copy the verified files under a versioned prefix, one object
   per key. Preserve raw Brotli bytes, with no HTTP `Content-Encoding`.
2. Unset `CURRENT_JS_BLOB_DIRECTORY` and set `CURRENT_JS_BLOB_BASE_URL` to the
   trusted HTTPS prefix that contains those files. Use the repository variable
   of that name for CI and the same build setting on the deployment project.
   A nonempty CI value omits the Git blobs from all three job checkouts.
   An unset repository variable expands to an empty string and keeps the
   local reader. Only trusted build settings
   may select the origin. Keep it free of credentials, query parameters and
   fragments. Requests use the exact hash key, reject redirects, require HTTP
   200 and time out after 30 seconds. Missing or corrupt objects fail the job.
   There is no automatic fallback or remote write.
3. Run the checks above starting with `--check` against the new source. Verify
   the CI workflows, demo tests and deployment prebuild with the local blobs
   omitted in an isolated checkout. Keep the old files until all consumers
   can read the new source. The repository currently has no configured
   external origin.
4. Once the cutover is verified, remove the tracked blobs and ignore their
   directory in a separate reviewed change. Keep the manifest, profiles,
   freeze evidence and original source files. Keep Git history intact so
   existing branches and earlier releases can still resolve their inputs.
5. Before removal, rollback means unsetting both overrides. After removal,
   restore the previous tracked pack and matching manifest together, or
   select the corresponding verified external directory. Check it before use.

## Browser delivery

After materialization, `apps/web/scripts/emit-lesson-renderers.mjs` checks
public Canvas scripts over 2,000,000 packed bytes. It tries lossless WebP
for embedded PNGs of at least 100,000 bytes, keeps only smaller files that
decode to identical dimensions and RGBA bytes, and verifies each resulting
script against [the pinned variants](../packages/demos/src/lesson-renderers.json).
The comparison uses the pack's Brotli quality 6, independent of CDN compression.
A changed source digest, output digest, packed size or variant set fails
the build. Inspect changes to those inputs before updating the pins.

Only the public build requests these variants. Each request carries the
variant digest in its filename, query and subresource integrity attribute.
The proxy checks the original asset and current release access first.
These new files are private to the browser cache. Old clients keep their
original URLs, and the controlled preview still uses the original renderers.
