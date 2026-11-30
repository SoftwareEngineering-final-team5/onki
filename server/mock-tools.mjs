import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { z } from 'zod';

export async function callMockTool(db, household, name, args, offline) {
  if (offline) throw new Error('모의 외부 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');

  const mock = new McpServer({ name: 'onki-mock-services', version: '1.0.0' });
  const result = data => ({
    content: [{ type: 'text', text: JSON.stringify(data) }],
    structuredContent: data
  });
  mock.registerTool('calendar_register_visit', {
    title: '모의 캘린더의 방문 일정 등록',
    inputSchema: {
      id: z.string().min(1), title: z.string().min(1),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().min(1)
    }
  }, ({ id, title, date, time }) => {
    db.prepare('INSERT INTO mock_calendar (household, event_id, title, date, time) VALUES (?, ?, ?, ?, ?) ON CONFLICT(household, event_id) DO NOTHING')
      .run(household, id, title, date, time);
    const event = db.prepare('SELECT event_id, title, date, time FROM mock_calendar WHERE household = ? AND event_id = ?')
      .get(household, id);
    return result({ event, mode: 'mock' });
  });
  mock.registerTool('home_set_device', {
    title: '가상 기기 전원 설정',
    inputSchema: { id: z.string().min(1), on: z.boolean() }
  }, ({ id, on }) => {
    db.prepare('INSERT INTO mock_device (household, device_id, powered) VALUES (?, ?, ?) ON CONFLICT(household, device_id) DO UPDATE SET powered = excluded.powered')
      .run(household, id, Number(on));
    return result({ id, on, mode: 'mock' });
  });

  const client = new Client({ name: 'onki-agent', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await mock.connect(serverTransport);
    await client.connect(clientTransport);
    const reply = await client.callTool({ name, arguments: args });
    if (reply.isError || !reply.structuredContent) throw new Error('모의 도구 처리가 완료되지 않았습니다. 입력값을 확인해 주세요.');
    return reply.structuredContent;
  } finally {
    await client.close();
    await mock.close();
  }
}
