/**
 * Extract room learning targets from educational prompts through the configured Qwen service.
 */

import { QwenService, OAI_MODEL } from './aiService';
import { AIAssistantConfig } from '../types';
import { isKnowledgePoint, renderPoint } from './knowledgePoints';
import type { KnowledgePoint } from './knowledgePoints';

export interface ExtractionResult {
  detection_areas: string[];
  knowledge_points?: KnowledgePoint[];
}

const EXTRACTION_CONFIG: AIAssistantConfig = {
  id: 'llm-extraction',
  room_id: 'system',
  model_name: OAI_MODEL,
  system_prompt: 'You extract specific learning targets from educational prompts and return only the requested JSON object.',
  temperature: 0.05,
  max_tokens: 3000,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

export class LLMExtractionService {
  static async extractFromSystemPrompt(systemPrompt: string): Promise<ExtractionResult> {
    if (!systemPrompt.trim()) {
      return { detection_areas: [] };
    }

    const extractionPrompt = `Extract the cybersecurity learning targets present in the supplied educational system prompt.

Use explicit learning-target or detection-area sections when present. Otherwise use the cybersecurity learning content in the prompt. Include safe actions as learning targets in the same list.
Preserve each complete knowledge point and its separate required fields without dropping concrete facts, examples, URLs, domains, prices, quoted text, or necessary context.
Do not invent targets or include instructions about the tutor's style, persona, or response format.
Every point must include a behavior task and either an observation or understanding task explicitly present in the supplied source. Do not invent a missing task, split one task into invented components, or turn recognition alone into behavior. If any point lacks these definitions, return an empty knowledge_points array so the tutor can supply them.

Return only a JSON object with this exact schema:
{"knowledge_points":[{"key":"kp1","title":"Point title","fields":{"observation":"Required observation","behavior":"Required behavior"}}]}
Use understanding instead of observation for an explicit What to understand task. Each field must be a nonempty string. Preserve source order; use distinct keys. If there are no complete learning targets, return {"knowledge_points":[]}.

System prompt:
${systemPrompt}`;

    try {
      const response = await QwenService.generateResponse(extractionPrompt, [], EXTRACTION_CONFIG);
      if (!response.success || !response.content) {
        console.warn('Qwen extraction failed:', response.error);
        return { detection_areas: [] };
      }

      const parsed: unknown = JSON.parse(response.content);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { detection_areas: [] };
      }

      const value = parsed as Record<string, unknown>;
      if (Object.keys(value).length !== 1 || !Array.isArray(value.knowledge_points) ||
          !value.knowledge_points.every(isKnowledgePoint) ||
          new Set(value.knowledge_points.map(point => point.key)).size !== value.knowledge_points.length) {
        return { detection_areas: [] };
      }

      const knowledge_points = value.knowledge_points;
      if (!knowledge_points.length) return { detection_areas: [] };
      return { detection_areas: knowledge_points.map(renderPoint), knowledge_points };
    } catch (error) {
      console.warn('LLM extraction failed:', error);
      return { detection_areas: [] };
    }
  }
}
