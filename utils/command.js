export function createCommand({ name, description, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }
    if (!description || typeof description !== 'string') {
        throw new Error('Command precisa receber uma description válida.')
    }
    if (typeof handle !== 'function') {
        throw new Error('Command precisa receber um handle(args) válido.')
    }
    return { name, description, handle }
}
