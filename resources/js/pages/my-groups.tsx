import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { groupApi } from '../api/groupApi'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'

const toggleGroup = (selectedIds: number[], groupId: number): number[] => {
    const isSelected = selectedIds.includes(groupId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== groupId)
    }
    return [...selectedIds, groupId]
}

function MyGroupsPage() {
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [saveError, setSaveError] = useState<string>('')
    const [saveSuccess, setSaveSuccess] = useState<string>('')

    useEffect(() => { requireAuth() }, [])
    const { data, isLoading, error, reload } = useAxios(async (signal) => {
        const [catalog, mine] = await Promise.all([groupApi.listPaginated(1, 50, signal), groupApi.listMyGroups(signal)])
        return { allGroups: catalog.result.data, myGroups: mine }
    }, [])

    useEffect(() => {
        if (!data) { return }
        setSelectedIds(data.myGroups.map((g) => g.id))
    }, [data])

    const handleToggle = (groupId: number): void => {
        setSaveError(''); setSaveSuccess('')
        setSelectedIds((prev) => toggleGroup(prev, groupId))
    }

    const handleSave = async (): Promise<void> => {
        setIsSaving(true); setSaveError(''); setSaveSuccess('')
        try {
            await groupApi.syncMyGroups(selectedIds)
            setSaveSuccess('Vínculos N×N salvos! As salas marcadas já estão liberadas no Chat (V9).')
            reload()
        } catch (err: unknown) { setSaveError(getErrorMessage(err)) }
        setIsSaving(false)
    }

    return (
        <>
            <Header current="/my-groups" />
            <main className="container" style={{ maxWidth: 680 }}>
                <div className="card stack">
                    <h2>Meus Grupos de Treino (V7 · N×N)</h2>
                    <p className="muted">Marque os grupos que você participa (tabela pivô user_groups).</p>
                    {isLoading && <p className="muted">Carregando grupos...</p>}
                    {error && <p className="error">{error}</p>}
                    {saveError && <p className="error">{saveError}</p>}
                    {saveSuccess && <p className="success">{saveSuccess}</p>}
                    {data && (
                        <div className="stack">
                            {data.allGroups.map((g) => (
                                <label key={g.id} className="row" style={{ cursor: 'pointer' }}>
                                    <input type="checkbox" style={{ width: 'auto' }} checked={selectedIds.includes(g.id)} onChange={() => handleToggle(g.id)} />
                                    <span><strong>{g.name}</strong> ({g.modality}) — <span className="muted">{g.description}</span></span>
                                </label>
                            ))}
                            <button type="button" disabled={isSaving} onClick={handleSave}>{isSaving ? 'Salvando...' : 'Salvar Meus Grupos'}</button>
                        </div>
                    )}
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<MyGroupsPage />)
