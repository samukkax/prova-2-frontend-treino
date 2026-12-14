import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

async function collectJsFiles(dirPath) {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    const collected = []
    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name)
        if (entry.isDirectory()) {
            collected.push(...(await collectJsFiles(fullPath)))
            continue
        }
        if (entry.name.endsWith('.js')) {
            collected.push(fullPath)
        }
    }
    return collected
}

export default async function loadUnits(dirPath, unitLabel) {
    const files = await collectJsFiles(dirPath)
    const units = {}
    for (const file of files) {
        const mod = await import(pathToFileURL(file).href)
        const unit = mod.default
        if (!unit || typeof unit.handle !== 'function') {
            continue
        }
        if (units[unit.name]) {
            throw new Error(`${unitLabel} duplicado: ${unit.name}`)
        }
        units[unit.name] = unit
    }
    return units
}
