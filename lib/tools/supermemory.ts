import { supermemoryTools } from '@supermemory/tools/ai-sdk';
import { tool, type Tool } from 'ai';
import { Supermemory } from 'supermemory';
import { z } from 'zod';
import { serverEnv } from '@/env/server';

export function createMemoryTools(userId: string) {
  const tools = supermemoryTools(serverEnv.SUPERMEMORY_API_KEY, {
    containerTags: [userId],
  });
  const client = new Supermemory({ apiKey: serverEnv.SUPERMEMORY_API_KEY });

  return {
    ...tools,
    add_memory: tool({
      description: 'Save a piece of information to the user’s memory.',
      inputSchema: z.object({ memory: z.string().min(1) }),
      execute: async ({ memory }) => {
        try {
          const result = await client.add({ content: memory, containerTags: [userId] });
          return { success: true, memory: { ...result, content: memory } };
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : String(error) };
        }
      },
    }),
  };
}

export type SearchMemoryTool = Tool<
  {
    informationToGet: string;
  },
  | {
      success: boolean;
      results: unknown[];
      count: number;
      error?: undefined;
    }
  | {
      success: boolean;
      error: string;
      results?: undefined;
      count?: undefined;
    }
>;

export type AddMemoryTool = Tool<
  {
    memory: string;
  },
  | {
      success: boolean;
      memory: {
        title?: string;
        summary?: string;
        content?: string;
        type?: string;
      };
      error?: undefined;
    }
  | {
      success: boolean;
      error: string;
      memory?: undefined;
    }
>;
