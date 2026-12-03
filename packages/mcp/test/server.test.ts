import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createMcpServer } from '../src/server.js';

describe('MCP', () => it('checks a plan over the SDK transport', async () => {
  const server = await createMcpServer();
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '1' });
  await server.connect(serverTransport); await client.connect(clientTransport);
  const result = await client.callTool({ name: 'check_plan', arguments: { request: 'release billing fix to prod' } });
  const content = (result as { content: { type: string; text: string }[] }).content;
  expect(content[0]).toMatchObject({ type: 'text' });
  expect(content[0].text).toContain('Decision ID:');
  await client.close(); await server.close();
}));
