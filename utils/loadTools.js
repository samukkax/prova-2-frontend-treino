import loadUnits from './loadUnits.js'
export default async (toolsPath) => Object.values(await loadUnits(toolsPath, 'Tool'))
