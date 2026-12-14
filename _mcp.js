import 'dotenv/config'
import express from 'express'
const app = express()
app.get('/health', (_req, res) => res.json({ ok: true, service: 'nodemcp' }))
app.listen(Number(process.env.MCP_PORT || 3003), () => console.log('[nodemcp] stub pronto'))
