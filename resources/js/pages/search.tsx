import { ChangeEvent, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { groupApi } from '../api/groupApi'
import { Header } from '../components/Header'
import type { Group } from '../types/models'

function SearchPage() {
    const [query, setQuery] = useState<string>('')
    const [results, setResults] = useState<Group[]>([])
    const [total, setTotal] = useState<number>(0)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>('')

    useEffect(() => { requireAuth() }, [])
    const handleQueryChange = (e: ChangeEvent<HTMLInputElement>): void => setQuery(e.target.value)

    useEffect(() => {
        const controller = new AbortController()
        const timerId = window.setTimeout(() => {
            setIsLoading(true); setError('')
            groupApi.search(query, controller.signal)
                .then((res) => { setResults(res.data); setTotal(res.total) })
                .catch((err: unknown) => { if (!axios.isCancel(err)) { setError(getErrorMessage(err)) } })
                .finally(() => { if (!controller.signal.aborted) { setIsLoading(false) } })
        }, 300)
        return () => { window.clearTimeout(timerId); controller.abort() }
    }, [query])

    return (
        <>
            <Header current="/search" />
            <main className="container">
                <div className="card stack">
                    <h2>Busca de Grupos (V8 · Elasticsearch + Debounce 300ms)</h2>
                    <input placeholder="Digite algo (ex.: corida, força, bike...)" value={query} onChange={handleQueryChange} />
                    {isLoading && <p className="muted">Buscando no Elasticsearch...</p>}
                    {error && <p className="error">{error}</p>}
                    {!isLoading && !error && <p className="success">{total} grupo(s) encontrado(s).</p>}
                    <table>
                        <thead><tr><th>ID</th><th>Nome</th><th>Modalidade</th><th>Descrição</th></tr></thead>
                        <tbody>
                            {results.map((g) => (
                                <tr key={g.id}><td>#{g.id}</td><td>{g.name}</td><td>{g.modality}</td><td>{g.description}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<SearchPage />)
