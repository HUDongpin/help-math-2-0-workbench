import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Independent of the registry being tested. The order includes repeated placements.
const courseDigest = '1c6f081a5ab149ffa5d63f9852be0cda7e55239d531743dfec96bacb3c5d4486';
const pageDigest = 'f145dbdd4222381856a79b69abcc65a6e0296a905a5bbb962b044c766bac9b17';
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function verifyRoster(courses) {
  assert.equal(courses.length, 73, 'The release route set needs 73 lessons');
  for (const [group, lessons, pages] of [
    ['3', 8, 546], ['4', 12, 645], ['5', 9, 560],
    ['shared/nms002', 12, 638], ['shared/geo001', 12, 595],
    ['shared/alg001', 12, 647], ['shared/dat001', 8, 402],
  ]) {
    const rows = courses.filter(c => c.path.startsWith(`/courses/${group}/`));
    assert.equal(rows.length, lessons, `Course matrix drifted for ${group} (lessons)`);
    assert.equal(rows.reduce((sum, c) => sum + c.pageCount, 0), pages,
      `Course matrix drifted for ${group} (placements)`);
  }
  const rows = courses.map(({path, pageCount, releaseId, firstAnimationId}) =>
    ({path, pageCount, releaseId, firstAnimationId}));
  assert.equal(digest(rows), courseDigest, 'Exact course matrix drifted (identity, order, count or opening)');
}

export function verifySequences(sequences) {
  assert.equal(digest(sequences), pageDigest, 'The ordered G3–G8 page roster changed');
}
