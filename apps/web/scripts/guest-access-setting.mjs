#!/usr/bin/env node
// Turns the private accounts file into the HELP_MATH_GUEST_ACCESS setting.
//   node scripts/guest-access-setting.mjs ACCOUNTS.md   prints the setting
//   node scripts/guest-access-setting.mjs --password    prints a new password
// Reads table rows that contain `username`, `password` and the word On.
import {createHash, randomInt} from 'node:crypto';
import {readFileSync} from 'node:fs';

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';
const file = process.argv[2];

if (file === '--password') {
  console.log(Array.from({length: 4}, () =>
    Array.from({length: 5}, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-'));
} else if (file) {
  const pairs = new Map();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const cells = line.split('|').map(cell => cell.trim());
    const at = cells.findIndex((cell, index) => /^`[a-z0-9-]{1,40}`$/u.test(cell)
      && /^`[a-z0-9]{5}(?:-[a-z0-9]{5}){3}`$/u.test(cells[index + 1] ?? ''));
    if (at < 0 || !cells.includes('On')) continue;
    const [username, password] = [cells[at], cells[at + 1]].map(cell => cell.slice(1, -1));
    if (pairs.has(username)) throw new Error(`Two rows use the username ${username}.`);
    pairs.set(username, createHash('sha256').update(`${username}.${password}`).digest('hex'));
  }
  if (!pairs.size) throw new Error('No guest with the status On was found.');
  console.log([...pairs].map(pair => pair.join(':')).join(','));
} else {
  console.error('Give the accounts file, or --password.');
  process.exitCode = 1;
}
