import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

async function connect(t, ...args) {
  const client = new Client({ name: 'local-test', version: '1' })
  t.after(() => client.close())
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('./server.mjs', import.meta.url)), ...args],
  }))
  return client
}
const read = r => JSON.parse(r.content[0].text)
test('默认未连接，仅开放状态查询', async t => {
  const c = await connect(t)
  assert.deepEqual((await c.listTools()).tools.map(x => x.name), ['coros_status'])
  assert.equal(read(await c.callTool({ name: 'coros_status' })).liveConnected, false)
})
test('演示数据标注来源，限定本人和日期，拒绝越界与无效输入', async t => {
  const c = await connect(t, '--demo')
  const { tools } = await c.listTools()
  assert.equal(tools.length, 3)
  assert.ok(tools.every(x => x.annotations.readOnlyHint))
  const list = read(await c.callTool({ name: 'coros_list_athletes' }))
  assert.equal(list.source, 'demo')
  assert.equal(list.athletes.length, 2)
  const query = overrides => c.callTool({ name: 'coros_list_activities', arguments: {
    athleteId: 'demo-a', start: '2026-12-01', end: '2026-12-01', ...overrides,
  } })
  const day = read(await query({}))
  assert.equal(day.source, 'demo')
  assert.deepEqual(day.activities.map(a => a.id), ['r1'])
  assert.deepEqual(read(await query({ start:'2026-11-01', end:'2026-11-30' })).activities, [])
  for (const arg of [{ athleteId: 'other' }, { start: '2026-12-02' }, { end: '2026-02-30' }]) {
    assert.equal((await query(arg)).isError, true)
  }
})
