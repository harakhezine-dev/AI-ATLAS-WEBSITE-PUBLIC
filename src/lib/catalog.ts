import categoriesRaw from '../data/categories.json';
import toolsRaw from '../data/tools.json';
import useCasesRaw from '../data/useCases.json';
import learningTracksRaw from '../data/learningTracks.json';
import updatesRaw from '../data/updates.json';
import type { AITool, AIUpdate, Category, LearningTrack, UseCase } from './types';

export const categories: Category[] = categoriesRaw as Category[];
export const tools: AITool[] = toolsRaw as AITool[];
export const useCases: UseCase[] = useCasesRaw as UseCase[];
export const learningTracks: LearningTrack[] = learningTracksRaw as LearningTrack[];
export const updates: AIUpdate[] = updatesRaw as AIUpdate[];

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

export function getToolBySlug(slug: string): AITool | undefined {
  return tools.find((t) => t.slug === slug);
}

export function getToolsByCategory(categoryId: string): AITool[] {
  return tools.filter((t) => t.category === categoryId);
}
