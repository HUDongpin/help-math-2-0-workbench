// CP2282 runtime input fingerprints generated from the verified pack.
export const G678_VERCEL_PREVIEW_INPUT_DIR = '.g678-preview-inputs';
export const G678_PRODUCTION_GRADE_REPORT = 'GRADE-MAPPING-READINESS.json';
export const G678_RELEASE_RUNTIME_LOCK = {
  "checkpointSha256": "d4d9da3c2fd1fc9424039e7149b440b4fffe40f5b48713a9012e581d7a8bc40a",
  "sourceManifestSha256": "3695649f3fb9d508b4d4a3c519597395c41107e978e40a903cbbcea68c8eea2f",
  gradeSourceManifestSha256: '712ba09b25db3d17dbc9afc54009e2c2c6d3414c987c275e1b0a42f31a28b9a2',
  "maxObjectBytes": 23387692,
  "assets": {
    "bytes": 12621754,
    "sha256": "6e70c9c19edd494d9781956749338202a2748019ec75174c09d506871097ba6c"
  },
  "courses": {
    "bytes": 4249592,
    "sha256": "1caa42b85f648828e9dc6077288369d79c112ba0674f5aaa5ac662b9ee6ac618"
  },
  // A reviewed seal can pin the output of map-shared-grade --check --require-approved.
  productionGrades: null as Readonly<{bytes: number; sha256: string}> | null
} as const;
