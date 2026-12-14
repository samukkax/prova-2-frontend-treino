import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { io, Socket } from 'socket.io-client'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { groupApi } from '../api/groupApi'
import { userApi } from '../api/userApi'
import { Header } from '../components/Header'
import type { ChatMessage, Group } from '../types/models'
import type { ClientToServerEvents, OnlineUser, ServerToClientEvents } from '../types/socket'

function ChatPage() {
    const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null)
    const bottomRef = useRef<HTMLDivElement | null>(null)
    const [myId, setMyId] = useState<number>(0)
    const [myGroups, setMyGroups] = useState<Group[]>([])
    const [roomId, setRoomId] = useState<number>(0)
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [typingName, setTypingName] = useState<string>('')
    const [text, setText] = useState<string>('')
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')

    useEffect(() => {
        if (!requireAuth()) { return }
        const controller = new AbortController()
        Promise.all([userApi.getMe(controller.signal), groupApi.listMyGroups(controller.signal)])
            .then(([me, groups]) => {
                setMyId(me.id); setMyGroups(groups)
                if (groups.length > 0) { setRoomId(groups[0].id) }
            })
            .catch((err: unknown) => setError(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
        return () => controller.abort()
    }, [])

    useEffect(() => {
        const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({ withCredentials: true })
        socketRef.current = socket
        socket.on('chat:presence', (p) => setOnlineUsers(p.users))
        socket.on('chat:message', (msg) => setMessages((prev) => [...prev, msg]))
        socket.on('chat:typing', (p) => { setTypingName(p.authorName); window.setTimeout(() => setTypingName(''), 1800) })
        socket.on('chat:error', (p) => setError(p.message))
        return () => { socket.disconnect(); socketRef.current = null }
    }, [])

    useEffect(() => {
        if (!roomId) { return }
        const controller = new AbortController()
        setError('')
        groupApi.listMessages(roomId, controller.signal).then((rows) => setMessages(rows)).catch(() => undefined)
        socketRef.current?.emit('chat:join', { roomId })
        return () => controller.abort()
    }, [roomId])

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    const handleRoomChange = (e: ChangeEvent<HTMLSelectElement>): void => setRoomId(Number(e.target.value))
    const handleTextChange = (e: ChangeEvent<HTMLInputElement>): void => {
        setText(e.target.value)
        if (roomId) { socketRef.current?.emit('chat:typing', { roomId }) }
    }
    const handleSend = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault()
        if (!roomId || !text.trim()) { return }
        socketRef.current?.emit('chat:message', { roomId, text: text.trim() })
        setText('')
    }

    return (
        <>
            <Header current="/chat" />
            <main className="container">
                <div className="card stack">
                    <h2>Chat da Sala (V9 · WebSocket + RabbitMQ)</h2>
                    {isLoading && <p className="muted">Carregando suas salas...</p>}
                    {error && <p className="error">{error}</p>}
                    {!isLoading && myGroups.length === 0 && <p className="muted">Entre em um grupo em Meus Grupos (V7) para liberar o chat.</p>}
                    {myGroups.length > 0 && (
                        <>
                            <div className="row">
                                <select value={roomId} onChange={handleRoomChange} style={{ maxWidth: 340 }}>
                                    {myGroups.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.modality})</option>)}
                                </select>
                                <span className="badge hit">Online: {onlineUsers.map((u) => u.name).join(', ') || 'conectando...'}</span>
                            </div>
                            <div className="chat-box">
                                {messages.map((m, idx) => {
                                    const senderId = m.userId ?? m.user_id
                                    const senderName = m.authorName ?? m.author_name ?? 'Atleta'
                                    const content = m.text ?? m.message ?? ''
                                    return <div key={m.id ?? idx} className={`msg ${senderId === myId ? 'mine' : ''}`}><strong>{senderName}:</strong> {content}</div>
                                })}
                                <div ref={bottomRef} />
                            </div>
                            {typingName && <p className="muted">{typingName} está digitando...</p>}
                            <form className="row" onSubmit={handleSend}>
                                <input placeholder="Escreva uma mensagem..." value={text} onChange={handleTextChange} />
                                <button type="submit">Enviar</button>
                            </form>
                        </>
                    )}
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<ChatPage />)
