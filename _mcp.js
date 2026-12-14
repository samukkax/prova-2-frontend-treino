import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Command } from 'commander'
import express from 'express'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import loadTools from './utils/loadTools.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const program = new Command()
program
    .option('--transport <transport>', 'http ou stdio', 'http')
    .option('--port <port>', 'Porta HTTP', '3003')
    .parse(process.argv)

const { transport, port } = program.opts()
const tools = await loadTools(path.join(__dirname, 'app', 'Tools'))
const log = (...args) => console.error(...args)

const createServer = () => {
    const server = new McpServer({ name: 'treinosquad-mcp', version: '1.0.0' })
    for (const tool of tools) {
        server.registerTool(
            tool.name,
            { description: tool.description, inputSchema: tool.input },
            async (args) => {
                try {
                    const result = await tool.handle(args)
                    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
                } catch (error) {
                    return { isError: true, content: [{ type: 'text', text: `Erro: ${error.message}` }] }
                }
            }
        )
    }
    return server
}

const startHttp = () => {
    const app = express()
    app.use(express.json())
    app.post('/mcp', async (request, response) => {
        const server = createServer()
        const httpTransport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
        response.on('close', () => { httpTransport.close(); server.close() })
        await server.connect(httpTransport)
        await httpTransport.handleRequest(request, response, request.body)
    })
    app.all('/mcp', (_req, res) => res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Método não permitido' }, id: null }))
    app.listen(Number(port), () => log(`[mcp] HTTP pronto com ${tools.length} tool(s) na porta ${port}`))
}

if (transport === 'stdio') {
    await createServer().connect(new StdioServerTransport())
    log(`[mcp] stdio pronto com ${tools.length} tool(s)`)
    process.exitCode = 0
}
if (transport !== 'stdio') {
    startHttp()
}
