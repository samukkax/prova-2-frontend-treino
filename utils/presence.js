const rooms = new Map()

const getRoomMap = (roomId) => {
    const key = Number(roomId)
    if (!rooms.has(key)) {
        rooms.set(key, new Map())
    }
    return rooms.get(key)
}

export function addPresence(roomId, socketId, user) {
    getRoomMap(roomId).set(socketId, user)
    return listPresence(roomId)
}

export function removePresence(roomId, socketId) {
    if (!roomId) {
        return []
    }
    const room = getRoomMap(roomId)
    room.delete(socketId)
    return listPresence(roomId)
}

export function listPresence(roomId) {
    const uniqueByUser = new Map()
    for (const user of getRoomMap(roomId).values()) {
        uniqueByUser.set(user.id, user)
    }
    return Array.from(uniqueByUser.values())
}
