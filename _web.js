import 'dotenv/config'
import express from 'express'
const app = express()
app.get('/health', (_req, res) => res.json({ ok: true, service: 'nodeweb' }))
app.listen(Number(process.env.NODE_WEB_PORT || 3000), () => console.log('[nodeweb] stub pronto'))
