// Synthetic integration fixture only. Never imported by the application.
import type {DatabaseSync} from 'node:sqlite';
import {emptyPilot} from '../lib/texas-pilot';
import type {TexasSchoolStore} from '../lib/texas-school.server';

export function schoolFixture(db: DatabaseSync): TexasSchoolStore {
  db.exec(`
    CREATE TABLE IF NOT EXISTS enrollment (
      school TEXT, classroom TEXT, subject TEXT, member TEXT, role TEXT,
      PRIMARY KEY (school, classroom, subject),
      UNIQUE (school, classroom, member), CHECK (role IN ('teacher','student'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS assignment (
      school TEXT, classroom TEXT, revision TEXT, topic TEXT, version INTEGER,
      PRIMARY KEY (school, classroom)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS work (
      school TEXT, classroom TEXT, revision TEXT, topic TEXT, member TEXT, version INTEGER, progress TEXT,
      PRIMARY KEY (school, classroom, revision, topic, member)
    ) STRICT;
  `);
  return {
    async transact({school, classroom, subject}, apply) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const membership = db.prepare(`SELECT member, role FROM enrollment
          WHERE school = ? AND classroom = ? AND subject = ?`).get(school, classroom, subject);
        if (!membership || (membership.role !== 'teacher' && membership.role !== 'student')) {
          db.exec('ROLLBACK');
          return {status: 403};
        }
        const actor = {id: String(membership.member), role: membership.role} as const;
        const row = db.prepare('SELECT * FROM assignment WHERE school = ? AND classroom = ?').get(school, classroom);
        const assignment = row ? {
          revision: String(row.revision), topic: row.topic === null ? null : String(row.topic), version: Number(row.version),
        } : null;
        const students = assignment?.topic ? db.prepare(`
          SELECT e.member, w.version, w.progress FROM enrollment e
          LEFT JOIN work w ON w.school=e.school AND w.classroom=e.classroom AND w.member=e.member
            AND w.revision=? AND w.topic=?
          WHERE e.school=? AND e.classroom=? AND e.role='student' AND (e.subject=? OR ?='teacher')
          ORDER BY e.member`).all(assignment.revision, assignment.topic, school, classroom, subject, actor.role)
          .map(s => ({
            id: String(s.member), version: Number(s.version ?? 0),
            progress: s.progress === null ? emptyPilot() : JSON.parse(String(s.progress)),
          })) : [];
        const {result, write} = apply({actor, assignment, students});
        if (write && 'assign' in write) {
          db.prepare(`INSERT INTO assignment VALUES(?,?,?,?,?) ON CONFLICT(school,classroom)
            DO UPDATE SET topic=excluded.topic, revision=excluded.revision, version=excluded.version`)
            .run(school, classroom, write.assign.revision, write.assign.topic, write.assign.version);
        } else if (write && 'save' in write) {
          if (!assignment?.topic) throw new Error('No active assignment');
          db.prepare(`INSERT INTO work VALUES(?,?,?,?,?,?,?) ON CONFLICT(school,classroom,revision,topic,member)
            DO UPDATE SET version=excluded.version, progress=excluded.progress`)
            .run(school, classroom, assignment.revision, assignment.topic, write.save.id,
              write.save.version, JSON.stringify(write.save.progress));
        }
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
