export type StackBuilderPersona = 'student' | 'developer' | 'researcher' | 'creator' | 'business';
export type StackBuilderGoal = 'coding' | 'research' | 'content' | 'automation';
export type StackBuilderTier = 'zero' | 'budget' | 'pro';
export type StackBuilderPlatform = 'web_cloud' | 'desktop_local' | 'cli_github';
export type StackBuilderPrivacy = 'public' | 'confidential';
export type StackBuilderHardware = 'laptop_8gb' | 'workstation_16gb' | 'cloud_only';

export interface StackBuilderState {
  persona: StackBuilderPersona;
  goal: StackBuilderGoal;
  tier: StackBuilderTier;
  platform: StackBuilderPlatform;
  privacy: StackBuilderPrivacy;
  hardware: StackBuilderHardware;
  requirements: string;
  offlineOnly: boolean;
}

export const STACK_BUILDER_MAX_REQUIREMENTS_LENGTH: 240;
export const STACK_BUILDER_DEFAULTS: Readonly<StackBuilderState>;

export function sanitizeStackBuilderRequirements(value: string | null | undefined): string;
export function parseStackBuilderState(search: string): StackBuilderState;
export function serializeStackBuilderState(search: string, state: StackBuilderState): string;
