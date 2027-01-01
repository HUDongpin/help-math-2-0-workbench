# Texas TEKS self-study release

## Scope and access

The public self-study collection has 58 units, 270 lessons and 271 content standards across grades 3–8. Each lesson has English and Spanish titles, narration, activities, guided questions and an independent practice check. The finance path is grouped into three units in the public directory. TEKS 7.6F and 7.12B share one lesson. Each lesson can open directly.

The home workspace links to `/texas` and `/es/texas`. For example, `/es/texas/grade-4/unit-07/lesson-01` opens the Spanish version of 4.5C. Lesson numbers start at 01 within each unit. The original 56 pilot paths, storage version and private local pilot controls remain separate.

Students can use the collection without a school login. The browser saves progress under `helpmath:texas-study:` with a lesson ID and its revision. The two languages share the same record. Clear it on shared devices using the directory's confirmation dialog. These records belong to the browser profile and can be changed or lost. They never count toward school grades.

The server sends a directory or a single learner lesson. Worked examples include the model data needed for local interaction. Guided questions and independent checks receive feedback from `POST /api/texas/check`. This stateless endpoint accepts one numeric choice or one array of numeric responses and the corresponding lesson, revision and question IDs. It does not save learner identities, issue credit or expose a teacher plan. Explanations after a submission are part of practice. The public exercises should not be used as confidential assessments. See [school integration](texas-school-integration.md) for the separate, disabled school service.

## Local verification

Use separate worktrees for builds with different asset settings. The release switch is off unless explicitly set to `1`. Build and run with the same value. Do not run a disabled build over a running server's asset directory. With the repository's locked dependencies and full deployment pack checked out, run the following from the repository root.

```sh
npm ci
node scripts/prepare-site-ci-assets.mjs
npm run test:site
export HELP_MATH_TEXAS_RELEASE=1
node scripts/prepare-texas-release.mjs
node scripts/prepare-texas-release.mjs --check
node scripts/g678-release-local.mjs build apps/web/.g678-preview-inputs
node scripts/g678-release-local.mjs start apps/web/.g678-preview-inputs 4391
```

The combined local profile uses pinned course metadata. Verifying all original middle-school media requires the existing complete private runtime. The builder verifies each current recording before shipping it. The only generated Texas assets are the server package and 3,236 content-addressed MP3 files. Review the traces for the course page and practice endpoint to confirm that the server package is present and audio is served separately.

Use an isolated output directory for each run. The scripts below are loopback-only. The practice test uses synthetic responses and clears only its own new browser context.

```sh
origin=http://127.0.0.1:4391
out=$(mktemp -d)
node curriculum/texas/pilot/check-texas-release.mjs --origin "$origin" --out "$out"
node curriculum/texas/pilot/browser-study-directory.mjs --origin "$origin" --out "$out/directory"
TX_ORIGIN="$origin" TX_OUT="$out/lessons" node curriculum/texas/pilot/browser-study-lessons.mjs
node curriculum/texas/pilot/browser-study-practice.mjs --origin "$origin" --out "$out/practice"
```

For the off-state check, run the same local server on another port with `HELP_MATH_TEXAS_RELEASE=0`, without rebuilding. Repeat the first check using that origin and `--off`. A build with the switch off also omits the generated recordings. Never reuse a stale asset directory or commit generated data.

## Preview, promotion and rollback

1. Use the protected [site release workflow](DEPLOYMENT.md) and the verified candidate in the existing helpmath-web project. Keep the local pilot, local authentication and local verification flags off. Enable **only** the Texas self-study switch `HELP_MATH_TEXAS_RELEASE=1` in the intended Preview environment for the candidate. Retain existing domain and deployment protections. Keep real school data and gradebook connections off.
2. Verify the deployment ID, Git SHA, project and access protection before testing the generated URL. Check that anonymous traffic cannot read protected Preview content or audio. In an authorized session test both languages, all grade and unit links, direct lesson entry, keyboard and touch navigation, the sample practice journey, exercise feedback, clearing local work, audio seeking and the missing-resource behavior. Confirm the 670 page variants, all 3,236 audio digests and the absence of student access to teacher data.
3. Use the same approved source for a staged production build with the Texas switch enabled at build time and runtime. A merged PR by itself leaves the switch off. Keep the old classroom inventory and content hashes intact. The Texas pages use separate static imports and require no net file exception. An unreviewed change to the classroom file list must stop the release. Verify the new and retained files, all 44 shared openings and an existing classroom tab across the transition.
4. After the required editorial, audio, classroom and release decisions, promote the verified deployment through the protected process. Confirm the apex redirect, the English and Spanish site links, access on both desktop and mobile, playback, exercise feedback and continued operation of the original 73 lessons. Record actual provider IDs and results separately.
5. If a regression occurs, restore the previous verified deployment through the existing project rollback process. A release built with the Texas switch disabled removes the public course entry and generated recordings. Verify disabled routes, API and audio return 404. Changing an environment variable alone does not replace an immutable deployment or recall content already downloaded.
