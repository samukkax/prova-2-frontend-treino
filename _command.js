import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import loadCommands from './utils/loadCommands.js'
import sequelize from './database/connections/sequelize.js'
import { closeRabbit } from './database/connections/rabbit.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const commandName = process.argv[2]
const commandArgs = process.argv.slice(3)
const commands = await loadCommands(path.join(__dirname, 'app', 'Commands'))

if (!commandName || !commands[commandName]) {
    console.log('Comandos disponíveis:', Object.keys(commands).join(', '))
    await sequelize.close()
    process.exit(commandName ? 1 : 0)
}
try {
    await commands[commandName].handle(commandArgs)
} catch (error) {
    console.error(`Erro no comando "${commandName}":`, error.message)
    process.exitCode = 1
}
await closeRabbit()
await sequelize.close()
