'use client';

import {useSyncExternalStore} from 'react';

import {
  readTeacherWorkspace,
  readTeacherWorkspaceOnServer,
  subscribeTeacherWorkspace,
} from '@/lib/teacher-workspace-state';

export function useTeacherWorkspace() {
  return useSyncExternalStore(
    subscribeTeacherWorkspace, readTeacherWorkspace, readTeacherWorkspaceOnServer,
  );
}
