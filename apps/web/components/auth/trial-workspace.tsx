'use client';

import dynamic from 'next/dynamic';

// Next keeps at most 100 KB of styles in one file, and production builds check
// the number of files the workspace loads on demand. The student and teacher
// styles therefore come with the home page; the workspace's own styles follow.
import '../student-practice.module.css';
import '../student-snowline.module.css';
import '../teacher-student-history.module.css';
import '../teacher-report.module.css';
import '../teacher-help.module.css';
import '../school-class-import.module.css';
import '../teacher-studio-hero.module.css';
import '../teacher-studio.module.css';
import '../teacher-class-board.module.css';
import '../teacher-class-picker.module.css';
import '../teacher-lesson-prep.module.css';

// The locale layout and home page share client references. Keep the workspace
// and teacher tools in a home-only chunk with server rendering enabled.
export const LearningPlatformWorkspace = dynamic(() =>
  import('../learning-platform-workspace').then(module => module.LearningPlatformWorkspace));
