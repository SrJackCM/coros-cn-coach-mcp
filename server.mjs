import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const server = new McpServer({ name: 'coros-cn-coach-mcp', version: '0.1.0' })
const demo = process.argv.includes('--demo')
const source = demo ? 'demo' : 'disconnected'
const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

function result(payload, isError = false) {
  return { isError, content: [{ type: 'text', text: JSON.stringify({ source, ...payload }) }] }
}

server.registerTool('coros_status', {
  description: '查看高驰中国区教练数据源的连接状态及能力。',
  annotations,
}, () => result({ region: 'CN', liveConnected: false, readOnly: true }))

if (demo) {
  const { athletes, activities } = await import('./demo.mjs')
  server.registerTool('coros_list_athletes', {
    description: '仅演示，列出虚拟教练获准查看的学员。',
    annotations,
  }, () => result({ athletes }))

  server.registerTool('coros_list_activities', {
    description: '仅演示，按学员及中国区自然日查询虚拟训练，含首尾日期。',
    inputSchema: z.strictObject({
      athleteId: z.string().min(1).max(64),
      start: z.iso.date(),
      end: z.iso.date(),
    }),
    annotations,
  }, ({ athleteId, start, end }) => {
    if (start > end) return result({ error: '日期范围无效' }, true)
    if (!athletes.some(a => a.id === athleteId)) return result({ error: '学员不可访问' }, true)
    const rows = activities.filter(a => a.athleteId === athleteId && a.date >= start && a.date <= end)
    return result({ athleteId, start, end, activities: rows })
  })
}
await server.connect(new StdioServerTransport())
