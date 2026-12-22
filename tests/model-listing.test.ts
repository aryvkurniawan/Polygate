import { test, expect } from 'bun:test';
import { modelListing } from '../backend/providers';

test('/v1/models entries carry OpenCode discovery limits, reasoning efforts, modalities and zero cache prices', () => {
  expect(modelListing({
    id: 'opencode/deepseek-v4.1-flash-free', providerId: 'opencode', context: 320000, output: 32000,
    reasoning: true, tools: true, images: true, efforts: ['low', 'high', 'max'],
  })).toEqual({
    id: 'opencode/deepseek-v4.1-flash-free', object: 'model', owned_by: 'opencode',
    context_length: 320000, max_output_tokens: 32000, top_provider: { max_completion_tokens: 32000 },
    architecture: { input_modalities: ['text', 'image'], output_modalities: ['text'] },
    supported_parameters: ['tools', 'reasoning', 'reasoning_effort'],
    reasoning: { supported_efforts: ['low', 'high', 'max'] },
    pricing: { prompt: '0', completion: '0', input_cache_read: '0', input_cache_write: '0' },
  });
});

test('/v1/models applies the measured context even when the stored row is stale', () => {
  expect(modelListing({ id: 'opencode/deepseek-v4.1-flash-free', providerId: 'opencode', context: 200000, output: 32000, reasoning: true, tools: true }).context_length).toBe(320000);
});

test('/v1/models fills FlyRouter DeepSeek Free limits, reasoning and vision when its catalog omits them', () => {
  const listing = modelListing({
    id: 'flyrouter/deepseek-v4.1-flash-1214-free', providerId: 'flyrouter',
    context: 0, output: 0, reasoning: false, tools: true,
  });
  expect(listing).toMatchObject({
    context_length: 1000000,
    max_output_tokens: 384000,
    top_provider: { max_completion_tokens: 384000 },
    architecture: { input_modalities: ['text', 'image'], output_modalities: ['text'] },
    supported_parameters: ['tools', 'reasoning', 'reasoning_effort'],
    reasoning: { supported_efforts: ['low', 'high', 'max'] },
  });
});

test('/v1/models entries omit unknown limits and modalities instead of claiming them', () => {
  const bare = modelListing({ id: 'x/y', providerId: 'p', context: 0, output: 0, reasoning: false, tools: false, efforts: [] });
  expect(bare).toEqual({
    id: 'x/y', object: 'model', owned_by: 'p', supported_parameters: [],
    pricing: { prompt: '0', completion: '0', input_cache_read: '0', input_cache_write: '0' },
  });
  expect(bare).not.toHaveProperty('architecture');
  expect(bare).not.toHaveProperty('reasoning');
  expect(modelListing({ id: 'x/text', providerId: 'p', context: 0, output: 0, reasoning: false, tools: true, images: false, efforts: [] }).architecture)
    .toEqual({ input_modalities: ['text'], output_modalities: ['text'] });
});
