import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { workoutApi } from '../api/workoutApi'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'
import type { Workout } from '../types/models'

function WorkoutsPage() {
    const [editingId, setEditingId] = useState<number | null>(null)
    const [title, setTitle] = useState<string>('')
    const [category, setCategory] = useState<string>('Musculação')
    const [duration, setDuration] = useState<string>('45')
    const [workoutDate, setWorkoutDate] = useState<string>('2026-12-14')
    const [notes, setNotes] = useState<string>('')
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [formError, setFormError] = useState<string>('')
    const [formSuccess, setFormSuccess] = useState<string>('')

    useEffect(() => { requireAuth() }, [])
    const { data, isLoading, error, reload } = useAxios((signal) => workoutApi.listAll(signal), [])

    const resetForm = (): void => {
        setEditingId(null); setTitle(''); setCategory('Musculação'); setDuration('45'); setNotes('')
    }
    const handleTitleChange = (e: ChangeEvent<HTMLInputElement>): void => setTitle(e.target.value)
    const handleCategoryChange = (e: ChangeEvent<HTMLSelectElement>): void => setCategory(e.target.value)
    const handleDurationChange = (e: ChangeEvent<HTMLInputElement>): void => setDuration(e.target.value)
    const handleDateChange = (e: ChangeEvent<HTMLInputElement>): void => setWorkoutDate(e.target.value)
    const handleNotesChange = (e: ChangeEvent<HTMLInputElement>): void => setNotes(e.target.value)

    const handleEditClick = (item: Workout): void => {
        setEditingId(item.id); setTitle(item.title); setCategory(item.category)
        setDuration(String(item.duration_minutes)); setWorkoutDate(item.workout_date); setNotes(item.notes ?? '')
        setFormError(''); setFormSuccess('')
    }

    const handleDeleteClick = async (id: number): Promise<void> => {
        setFormError(''); setFormSuccess('')
        try {
            await workoutApi.remove(id)
            setFormSuccess('Treino excluído com sucesso.')
            reload()
        } catch (err: unknown) { setFormError(getErrorMessage(err)) }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        setFormError(''); setFormSuccess('')
        const minutes = Number(duration)
        if (!title.trim() || !workoutDate || minutes <= 0) {
            setFormError('Informe título, data e duração válida em minutos.')
            return
        }
        setIsSaving(true)
        const payload = { title, category, duration_minutes: minutes, notes: notes.trim() || null, workout_date: workoutDate }
        try {
            if (editingId) { await workoutApi.update(editingId, payload) }
            if (!editingId) { await workoutApi.create(payload) }
            setFormSuccess(editingId ? 'Treino atualizado!' : 'Treino registrado em /me/workouts!')
            resetForm()
            reload()
        } catch (err: unknown) { setFormError(getErrorMessage(err)) }
        setIsSaving(false)
    }

    return (
        <>
            <Header current="/workouts" />
            <main className="container">
                <div className="card stack">
                    <h2>{editingId ? `Editar Treino #${editingId}` : 'Meus Treinos (V5 · 1×N)'}</h2>
                    {formError && <p className="error">{formError}</p>}
                    {formSuccess && <p className="success">{formSuccess}</p>}
                    <form className="stack" onSubmit={handleSubmit}>
                        <div className="row">
                            <input placeholder="Título do treino" value={title} onChange={handleTitleChange} />
                            <select value={category} onChange={handleCategoryChange}>
                                <option value="Musculação">Musculação</option>
                                <option value="Corrida">Corrida</option>
                                <option value="Ciclismo">Ciclismo</option>
                                <option value="Calistenia">Calistenia</option>
                            </select>
                        </div>
                        <div className="row">
                            <input type="number" min={1} placeholder="Duração (min)" value={duration} onChange={handleDurationChange} />
                            <input type="date" value={workoutDate} onChange={handleDateChange} />
                            <input placeholder="Observações (opcional)" value={notes} onChange={handleNotesChange} />
                        </div>
                        <div className="row">
                            <button type="submit" disabled={isSaving}>{isSaving ? 'Salvando...' : editingId ? 'Atualizar' : 'Adicionar Treino'}</button>
                            {editingId && <button type="button" className="secondary" onClick={resetForm}>Cancelar</button>}
                        </div>
                    </form>
                </div>
                <div className="card">
                    <h3>Histórico Pessoal</h3>
                    {isLoading && <p className="muted">Carregando seus treinos...</p>}
                    {error && <p className="error">{error}</p>}
                    {data && (
                        <table>
                            <thead><tr><th>Data</th><th>Treino</th><th>Categoria</th><th>Duração</th><th>Ações</th></tr></thead>
                            <tbody>
                                {data.map((w) => (
                                    <tr key={w.id}>
                                        <td>{w.workout_date}</td><td>{w.title}</td><td>{w.category}</td><td>{w.duration_minutes} min</td>
                                        <td className="row">
                                            <button type="button" className="secondary" onClick={() => handleEditClick(w)}>Editar</button>
                                            <button type="button" className="danger" onClick={() => handleDeleteClick(w.id)}>Excluir</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<WorkoutsPage />)
