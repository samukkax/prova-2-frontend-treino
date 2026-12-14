import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { requireAuth } from '../api/_clientApi'
import { userApi } from '../api/userApi'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'

function UsersPage() {
    const [page, setPage] = useState<number>(1)
    useEffect(() => { requireAuth() }, [])

    const { data, isLoading, error, reload } = useAxios(
        (signal) => userApi.listPaginated(page, 5, signal),
        [page]
    )

    const handlePrevPage = (): void => setPage((prev) => Math.max(1, prev - 1))
    const handleNextPage = (): void => { if (data?.result.next) { setPage(data.result.next) } }
    const isHit = data?.cacheStatus === 'HIT'

    return (
        <>
            <Header current="/users" />
            <main className="container">
                <div className="card">
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                        <h2>Diretório de Atletas (V2)</h2>
                        <div className="row">
                            {data && <span className={`badge ${isHit ? 'hit' : 'miss'}`}>X-Cache: {data.cacheStatus}</span>}
                            <button type="button" className="secondary" onClick={reload}>Recarregar</button>
                        </div>
                    </div>
                    {isLoading && <p className="muted">Carregando atletas...</p>}
                    {error && <p className="error">{error}</p>}
                    {data && (
                        <>
                            <p className="success" style={{ marginTop: 10 }}>
                                Página {data.result.page} · Total de {data.result.total} atletas cadastrados.
                            </p>
                            <table>
                                <thead><tr><th>ID</th><th>Nome</th><th>E-mail</th><th>Foto</th></tr></thead>
                                <tbody>
                                    {data.result.data.map((u) => (
                                        <tr key={u.id}><td>#{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.picture ?? '—'}</td></tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="row" style={{ marginTop: 14 }}>
                                <button type="button" className="secondary" disabled={page <= 1} onClick={handlePrevPage}>Anterior</button>
                                <button type="button" disabled={!data.result.next} onClick={handleNextPage}>Próxima</button>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<UsersPage />)
