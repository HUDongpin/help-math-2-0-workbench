// An explicit opt-in for the self-study release. The legacy local pilot,
// classroom permissions and school records have their own access checks.
export function texasReleaseEnabled() {
  return process.env.HELP_MATH_TEXAS_PACKAGED !== '0' && process.env.HELP_MATH_TEXAS_RELEASE === '1';
}

export function texasAudioPath(path: string) {
  return /^\/texas-audio\/(?:en|es)-[a-f0-9]{24}\.mp3$/.test(path);
}
