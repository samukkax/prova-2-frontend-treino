import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { groupApi } from '../api/groupApi'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import type { Group } from '../types/models'

function GroupsPage() {
    const [page, setPage] = useState<number>(1)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [name, setName] = useState<string>('')
    const [modality, setModality] = useState<string>('Corrida')
    const [description, setDescription] = useState<string>('')
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [formError, setFormError] = useState<string>('')
    const [formSuccess, setFormSuccess] = useState<string>('')

    useEffect(() => { requireAuth() }, [])
    const { data, isLoading, error, reload } = useAxios((signal) => groupApi.listPaginated(page, 10, signal), [page])

    const resetForm = (): void => { setEditingId(null); setName(''); setModality('Corrida'); setDescription('') }
    const handleNameChange = (e: ChangeEvent<HTMLInputElement>): void => setName(e.target.value)
    const handleModalityChange = (e: ChangeEvent<HTMLInputElement>): void => setModality(e.target.value)
    const handleDescriptionChange = (e: ChangeEvent<HTMLInputElement>): void => setDescription(e.target.value)
    const handlePrevPage = (): void => setPage((prev) => Math.max(1, prev - 1))
    const handleNextPage = (): void => { if (data?.result.next) { setPage(data.result.next) } }

    const handleEditClick = (group: Group): void => {
        setEditingId(group.id); setName(group.name); setModality(group.modality); setDescription(group.description)
        setFormError(''); setFormSuccess('')
    }

    const handleDeleteClick = async (id: number): Promise<void> => {
        setFormError(''); setFormSuccess('')
        try {
            await groupApi.remove(id)
            setFormSuccess('Grupo removido (cache invalidado e SyncElasticJob despachado).')
            reload()
        } catch (err: unknown) { setFormError(getErrorMessage(err)) }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        setFormError(''); setFormSuccess('')
        if (!name.trim() || !modality.trim()) {
            setFormError('Informe o nome e a modalidade do grupo.')
            return
        }
        setIsSaving(true)
        try {
            if (editingId) { await groupApi.update(editingId, { name, modality, description }) }
            if (!editingId) { await groupApi.create({ name, modality, description }) }
            setFormSuccess(editingId ? 'Grupo atualizado!' : 'Grupo criado e enviado para fila do Elasticsearch!')
            resetForm()
            reload()
        } catch (err: unknown) { setFormError(getErrorMessage(err)) }
        setIsSaving(false)
    }

    const isHit = data?.cacheStatus === 'HIT'
    return (
        <>
            <Header current="/groups" />
            <main className="container">
                <div className="card stack">
                    <h2>{editingId ? `Editar Grupo #${editingId}` : 'Grupos de Treino (V6 · CRUD)'}</h2>
                    {formError && <p className="error">{formError}</p>}
                    {formSuccess && <p className="success">{formSuccess}</p>}
                    <form className="stack" onSubmit={handleSubmit}>
                        <div className="row">
                            <input placeholder="Nome do grupo" value={name} onChange={handleNameChange} />
                            <input placeholder="Modalidade (ex.: Corrida)" value={modality} onChange={handleModalityChange} />
                        </div>
                        <input placeholder="Descrição do grupo" value={description} onChange={handleDescriptionChange} />
                        <div className="row">
                            <button type="submit" disabled={isSaving}>{isSaving ? 'Salvando...' : editingId ? 'Atualizar' : 'Criar Grupo'}</button>
                            {editingId && <button type="button" className="secondary" onClick={resetForm}>Cancelar</button>}
                        </div>
                    </form>
                </div>
                <div className="card">
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                        <h3>Catálogo de Grupos</h3>
                        {data && <span className={`badge ${isHit ? 'hit' : 'miss'}`}>X-Cache: {data.cacheStatus}</span>}
                    </div>
                    {isLoading && <p className="muted">Carregando grupos...</p>}
                    {error && <p className="error">{error}</p>}
                    {data && (
                        <>
                            <table>
                                <thead><tr><th>ID</th><th>Grupo</th><th>Modalidade</th><th>Descrição</th><th>Ações</th></tr></thead>
                                <tbody>
                                    {data.result.data.map((g) => (
                                        <tr key={g.id}>
                                            <td>#{g.id}</td><td>{g.name}</td><td>{g.modality}</td><td>{g.description}</td>
                                            <td className="row">
                                                <button type="button" className="secondary" onClick={() => handleEditClick(g)}>Editar</button>
                                                <button type="button" className="danger" onClick={() => handleDeleteClick(g.id)}>Excluir</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="row" style={{ marginTop: 12 }}>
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

createRoot(document.getElementById('root')!).render(<GroupsPage />)
