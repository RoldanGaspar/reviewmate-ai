import { ExtractedKnowledge } from "./extractor.ts";

export interface MergedConcept {
  concept: string;
  sources: number[];
  frequency: number;
  confidenceScore: number;
}

export interface MergedDefinition {
  term: string;
  definition: string;
  sources: number[];
  frequency: number;
  confidenceScore: number;
}

export interface UnifiedKnowledgeGraph {
  concepts: MergedConcept[];
  definitions: MergedDefinition[];
  facts: { fact: string; source: number }[];
  examples: { example: string; source: number }[];
  relationships: { relation: string; source: number }[];
  totalChunks: number;
}

// Simple string similarity to deduplicate slightly different casings/spellings
function isSimilar(a: string, b: string): boolean {
  return a.toLowerCase().trim() === b.toLowerCase().trim();
}

function calculateConfidence(frequency: number, totalChunks: number): number {
  if (totalChunks <= 1) return 0.90; // Default high confidence if only 1 chunk exists
  // Frequency across chunks increases confidence. Max 0.99
  const base = 0.60;
  const bonus = (frequency / totalChunks) * 0.40;
  return Math.min(0.99, base + bonus);
}

export function mergeKnowledge(extractions: ExtractedKnowledge[], totalChunks: number): UnifiedKnowledgeGraph {
  const unified: UnifiedKnowledgeGraph = {
    concepts: [],
    definitions: [],
    facts: [],
    examples: [],
    relationships: [],
    totalChunks
  };

  for (const chunk of extractions) {
    // Merge Concepts
    for (const c of chunk.concepts) {
      const existing = unified.concepts.find(x => isSimilar(x.concept, c));
      if (existing) {
        existing.frequency += 1;
        if (!existing.sources.includes(chunk.sourceChunk)) {
          existing.sources.push(chunk.sourceChunk);
        }
      } else {
        unified.concepts.push({ concept: c, sources: [chunk.sourceChunk], frequency: 1, confidenceScore: 0 });
      }
    }

    // Merge Definitions
    for (const d of chunk.definitions) {
      if (!d.term) continue;
      const existing = unified.definitions.find(x => isSimilar(x.term, d.term));
      if (existing) {
        existing.frequency += 1;
        if (!existing.sources.includes(chunk.sourceChunk)) {
          existing.sources.push(chunk.sourceChunk);
        }
        // Keep the longer definition if it seems more complete
        if (d.definition.length > existing.definition.length) {
          existing.definition = d.definition;
        }
      } else {
        unified.definitions.push({ term: d.term, definition: d.definition || "", sources: [chunk.sourceChunk], frequency: 1, confidenceScore: 0 });
      }
    }

    // Pass through facts, examples, relationships (they are harder to dedupe exactly via code, the LLM will weave them)
    for (const f of chunk.facts) unified.facts.push({ fact: f, source: chunk.sourceChunk });
    for (const e of chunk.examples) unified.examples.push({ example: e, source: chunk.sourceChunk });
    for (const r of chunk.relationships) unified.relationships.push({ relation: r, source: chunk.sourceChunk });
  }

  // Calculate final confidence scores based on frequencies
  for (const c of unified.concepts) {
    c.confidenceScore = calculateConfidence(c.frequency, totalChunks);
  }
  for (const d of unified.definitions) {
    d.confidenceScore = calculateConfidence(d.frequency, totalChunks);
  }

  // Sort by highest confidence
  unified.concepts.sort((a, b) => b.confidenceScore - a.confidenceScore);
  unified.definitions.sort((a, b) => b.confidenceScore - a.confidenceScore);

  return unified;
}
