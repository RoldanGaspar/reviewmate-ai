export interface Chunk {
  id: number;
  content: string;
  charCount: number;
}

export function chunkText(text: string, maxChunkSize: number = 15000): Chunk[] {
  if (!text) return [];
  
  const chunks: Chunk[] = [];
  let currentChunk = "";
  let chunkId = 1;

  // Split by double newlines to preserve paragraphs/headings
  const blocks = text.split(/\n\s*\n/);

  for (const block of blocks) {
    if ((currentChunk.length + block.length) > maxChunkSize && currentChunk.length > 0) {
      chunks.push({ id: chunkId++, content: currentChunk.trim(), charCount: currentChunk.length });
      currentChunk = "";
    }
    
    // If a single block is larger than maxChunkSize, we have to split it by single newlines
    if (block.length > maxChunkSize) {
      const lines = block.split('\n');
      for (const line of lines) {
        if ((currentChunk.length + line.length) > maxChunkSize && currentChunk.length > 0) {
          chunks.push({ id: chunkId++, content: currentChunk.trim(), charCount: currentChunk.length });
          currentChunk = "";
        }
        currentChunk += line + '\n';
      }
    } else {
      currentChunk += block + '\n\n';
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push({ id: chunkId++, content: currentChunk.trim(), charCount: currentChunk.length });
  }

  return chunks;
}
