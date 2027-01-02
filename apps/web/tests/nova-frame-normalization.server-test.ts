import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';

import {normalizeNovaTutorFrame, NovaFrameNormalizationError} from '../lib/nova-frame-normalization.server';
import {novaTutorRequestSchema} from '../lib/nova-request-schema';

test('Nova validates the lesson binding and normalizes a classroom image locally', async () => {
  const page = {releaseId: 'lesson-g04-l03-negative-numbers', globalPageOrdinal: 1, animationId: 'course-g04-l03-ir-001-341242cc'};
  const png = await sharp({create: {width: 24, height: 16, channels: 4, background: '#33669980'}}).png().toBuffer();
  const frame = {...page, width: 24, height: 16, dataUrl: 'data:image/png;base64,' + png.toString('base64')};
  const request = {
    message: 'What is below zero?', locale: 'en', frame,
    context: {...page, grade: 4, lesson: 3, activePageCount: 39, sectionCode: 'IR', sectionTitle: 'Introduction',
      pageTitle: 'Introduction', pageTitleEnglish: 'Introduction', pageTitleSpanish: null,
      locale: 'en', pageTitleUsesEnglishFallback: false, assessment: false},
  };
  const parsed = novaTutorRequestSchema.parse(request);
  const normalized = await normalizeNovaTutorFrame(parsed.frame!);
  assert.match(normalized.dataUrl, /^data:image\/jpeg;base64,/u);
  const image = await sharp(Buffer.from(normalized.dataUrl.split(',')[1]!, 'base64')).metadata();
  assert.deepEqual([image.format, image.width, image.height, image.hasAlpha], ['jpeg', 24, 16, false]);
  assert.equal(novaTutorRequestSchema.safeParse({...request, frame: {...frame, globalPageOrdinal: 2}}).success, false);
  await assert.rejects(normalizeNovaTutorFrame({...frame, width: 25}), NovaFrameNormalizationError);
});
