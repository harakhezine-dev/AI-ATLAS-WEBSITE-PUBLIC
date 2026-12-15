export const STACK_BUILDER_MAX_REQUIREMENTS_LENGTH = 240;

export const STACK_BUILDER_DEFAULTS = Object.freeze({
  persona: 'developer',
  goal: 'coding',
  tier: 'zero',
  platform: 'web_cloud',
  privacy: 'public',
  hardware: 'laptop_8gb',
  requirements: '',
  offlineOnly: false,
});

const ALLOWED = Object.freeze({
  persona: ['student', 'developer', 'researcher', 'creator', 'business'],
  goal: ['coding', 'research', 'content', 'automation'],
  tier: ['zero', 'budget', 'pro'],
  platform: ['web_cloud', 'desktop_local', 'cli_github'],
  privacy: ['public', 'confidential'],
  hardware: ['laptop_8gb', 'workstation_16gb', 'cloud_only'],
});

function normalizeSearch(search) {
  if (typeof search !== 'string' || !search) return '';
  return search.startsWith('?') ? search.slice(1) : search;
}

function validChoice(value, allowed, fallback) {
  return typeof value === 'string' && allowed.includes(value) ? value : fallback;
}

function readChoice(params, key, allowed, fallback) {
  return validChoice(params.get(key), allowed, fallback);
}

/**
 * Normalize the user-supplied project note before keeping it in a share URL.
 * Preserve Myanmar Unicode, normalize to NFC and remove control characters.
 */
export function sanitizeStackBuilderRequirements(value) {
  if (typeof value !== 'string' || !value) return '';
  const normalized = value
    .normalize('NFC')
    .replace(/[\u0000-\u001F\u007F]/g, '');
  return Array.from(normalized)
    .slice(0, STACK_BUILDER_MAX_REQUIREMENTS_LENGTH)
    .join('')
    .trim();
}

/**
 * Restore a validated Stack Builder configuration from a query string.
 * Unknown or invalid values fall back to safe defaults.
 */
export function parseStackBuilderState(search) {
  const params = new URLSearchParams(normalizeSearch(search));
  const privacy = readChoice(params, 'privacy', ALLOWED.privacy, STACK_BUILDER_DEFAULTS.privacy);
  const offlineOnly = params.get('offline') === '1';
  const shareableRequirements = privacy === 'public' && !offlineOnly
    ? sanitizeStackBuilderRequirements(params.get('requirements') ?? '')
    : '';

  return {
    persona: readChoice(params, 'persona', ALLOWED.persona, STACK_BUILDER_DEFAULTS.persona),
    goal: readChoice(params, 'goal', ALLOWED.goal, STACK_BUILDER_DEFAULTS.goal),
    tier: readChoice(params, 'tier', ALLOWED.tier, STACK_BUILDER_DEFAULTS.tier),
    platform: readChoice(params, 'platform', ALLOWED.platform, STACK_BUILDER_DEFAULTS.platform),
    privacy,
    hardware: readChoice(params, 'hardware', ALLOWED.hardware, STACK_BUILDER_DEFAULTS.hardware),
    requirements: shareableRequirements,
    offlineOnly,
  };
}

/**
 * Serialize Stack Builder state while preserving unrelated query parameters
 * such as UTM tags or externally managed campaign identifiers.
 */
export function serializeStackBuilderState(search, state) {
  const params = new URLSearchParams(normalizeSearch(search));
  params.set('persona', validChoice(state.persona, ALLOWED.persona, STACK_BUILDER_DEFAULTS.persona));
  params.set('goal', validChoice(state.goal, ALLOWED.goal, STACK_BUILDER_DEFAULTS.goal));
  params.set('tier', validChoice(state.tier, ALLOWED.tier, STACK_BUILDER_DEFAULTS.tier));
  params.set('platform', validChoice(state.platform, ALLOWED.platform, STACK_BUILDER_DEFAULTS.platform));
  params.set('privacy', validChoice(state.privacy, ALLOWED.privacy, STACK_BUILDER_DEFAULTS.privacy));
  params.set('hardware', validChoice(state.hardware, ALLOWED.hardware, STACK_BUILDER_DEFAULTS.hardware));

  const canShareRequirements = state.privacy === 'public' && state.offlineOnly !== true;
  const requirements = canShareRequirements
    ? sanitizeStackBuilderRequirements(state.requirements ?? '')
    : '';
  if (requirements) params.set('requirements', requirements);
  else params.delete('requirements');

  if (state.offlineOnly === true) params.set('offline', '1');
  else params.delete('offline');

  return params.toString();
}
