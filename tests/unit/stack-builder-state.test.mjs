import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STACK_BUILDER_DEFAULTS,
  STACK_BUILDER_MAX_REQUIREMENTS_LENGTH,
  parseStackBuilderState,
  sanitizeStackBuilderRequirements,
  serializeStackBuilderState,
} from '../../src/lib/stack-builder-state.js';

test('parses a complete, valid shared blueprint configuration', () => {
  const state = parseStackBuilderState(
    '?persona=researcher&goal=research&tier=budget&platform=desktop_local&privacy=confidential&hardware=workstation_16gb&requirements=Myanmar%20PDF%20RAG&offline=1'
  );

  assert.deepEqual(state, {
    persona: 'researcher',
    goal: 'research',
    tier: 'budget',
    platform: 'desktop_local',
    privacy: 'confidential',
    hardware: 'workstation_16gb',
    requirements: '',
    offlineOnly: true,
  });
});

test('rejects unknown enum values and falls back to safe defaults', () => {
  assert.deepEqual(parseStackBuilderState(
    '?persona=admin&goal=unknown&tier=free&platform=remote&privacy=secret&hardware=gpu&offline=yes'
  ), STACK_BUILDER_DEFAULTS);
});

test('normalizes Myanmar-compatible text to NFC, removes controls and limits the note by code point', () => {
  const input = `မြန်မာ\u0000e\u0301 ${'x'.repeat(STACK_BUILDER_MAX_REQUIREMENTS_LENGTH + 20)}`;
  const result = sanitizeStackBuilderRequirements(input);

  assert.equal(result, result.normalize('NFC'));
  assert.equal(result.includes('\u0000'), false);
  assert.equal(Array.from(result).length, STACK_BUILDER_MAX_REQUIREMENTS_LENGTH);
});

test('serializes state without dropping unrelated campaign parameters', () => {
  const query = serializeStackBuilderState('?utm_source=qa&campaign=stage-3&offline=1', {
    ...STACK_BUILDER_DEFAULTS,
    persona: 'student',
    goal: 'content',
    tier: 'pro',
    platform: 'cli_github',
    privacy: 'public',
    hardware: 'workstation_16gb',
    requirements: 'မြန်မာ PDF',
    offlineOnly: false,
  });
  const params = new URLSearchParams(query);

  assert.equal(params.get('utm_source'), 'qa');
  assert.equal(params.get('campaign'), 'stage-3');
  assert.equal(params.get('persona'), 'student');
  assert.equal(params.get('goal'), 'content');
  assert.equal(params.get('tier'), 'pro');
  assert.equal(params.get('platform'), 'cli_github');
  assert.equal(params.get('privacy'), 'confidential');
  assert.equal(params.get('hardware'), 'workstation_16gb');
  assert.equal(params.get('requirements'), 'မြန်မာ PDF');
  assert.equal(params.has('offline'), false);
});

test('clears optional values when a note is blank and offline mode is disabled', () => {
  const query = serializeStackBuilderState('?requirements=old&offline=1&utm_medium=share', {
    ...STACK_BUILDER_DEFAULTS,
    requirements: '   ',
    offlineOnly: false,
  });
  const params = new URLSearchParams(query);

  assert.equal(params.has('requirements'), false);
  assert.equal(params.has('offline'), false);
  assert.equal(params.get('utm_medium'), 'share');
});


test('does not place project notes in shared URLs for confidential or strict-offline configurations', () => {
  for (const privacy of ['confidential', 'public']) {
    const state = {
      ...STACK_BUILDER_DEFAULTS,
      privacy,
      requirements: 'Sensitive project description',
      offlineOnly: privacy === 'public',
    };
    const query = serializeStackBuilderState('?utm_source=privacy-test&requirements=old', state);
    const params = new URLSearchParams(query);
    assert.equal(params.get('utm_source'), 'privacy-test');
    assert.equal(params.has('requirements'), false);
    assert.equal(parseStackBuilderState(query).requirements, '');
  }
});

test('drops a manually supplied requirements parameter when restored as confidential', () => {
  const state = parseStackBuilderState(
    '?privacy=confidential&requirements=must-not-be-retained&persona=researcher'
  );
  assert.equal(state.privacy, 'confidential');
  assert.equal(state.requirements, '');
  assert.equal(state.persona, 'researcher');
});

test('round-trips the validated state through a share URL', () => {
  const original = {
    ...STACK_BUILDER_DEFAULTS,
    persona: 'creator',
    goal: 'content',
    tier: 'budget',
    platform: 'desktop_local',
    privacy: 'public',
    hardware: 'laptop_8gb',
    requirements: 'Bilingual Myanmar Unicode',
    offlineOnly: false,
  };
  const query = serializeStackBuilderState('?utm_campaign=atlas', original);
  const restored = parseStackBuilderState(query);

  assert.deepEqual(restored, { ...original });
});
