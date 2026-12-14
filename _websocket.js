import 'dotenv/config'
import http from 'node:http'
http.createServer((_req, res) => res.end('ws stub')).listen(Number(process.env.NODE_WEBSOCKET_PORT || 3001), () => console.log('[nodewebsocket] stub pronto'))
