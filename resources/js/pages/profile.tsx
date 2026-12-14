import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { userApi } from '../api/userApi'
import { useAxios } from '../hooks/useAxios'
import { Header } from '../components/Header'

function ProfilePage() {
    const nameInputRef = useRef<HTMLInputElement | null>(null)
    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [saveError, setSaveError] = useState<string>('')
    const [saveSuccess, setSaveSuccess] = useState<string>('')

    useEffect(() => { requireAuth() }, [])
    const { data, isLoading, error, reload } = useAxios((signal) => userApi.getMe(signal), [])

    useEffect(() => {
        if (!data) { return }
        setName(data.name)
        setEmail(data.email)
    }, [data])

    const handleNameChange = (e: ChangeEvent<HTMLInputElement>): void => setName(e.target.value)
    const handleEmailChange = (e: ChangeEvent<HTMLInputElement>): void => setEmail(e.target.value)
    const handleFocusName = (): void => nameInputRef.current?.focus()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        setSaveError('')
        setSaveSuccess('')
        if (!name.trim() || !email.trim()) {
            setSaveError('Nome e e-mail são obrigatórios.')
            return
        }
        setIsSaving(true)
        try {
            await userApi.updateMe({ name, email })
            setSaveSuccess('Perfil atualizado com sucesso via GET/PUT /me!')
            reload()
        } catch (err: unknown) {
            setSaveError(getErrorMessage(err))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <>
            <Header current="/profile" />
            <main className="container" style={{ maxWidth: 560 }}>
                <div className="card stack">
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                        <h2>Meu Perfil Contextual (V3)</h2>
                        <button type="button" className="secondary" onClick={handleFocusName}>Focar Nome</button>
                    </div>
                    {isLoading && <p className="muted">Carregando perfil...</p>}
                    {error && <p className="error">{error}</p>}
                    {saveError && <p className="error">{saveError}</p>}
                    {saveSuccess && <p className="success">{saveSuccess}</p>}
                    <form className="stack" onSubmit={handleSubmit}>
                        <input ref={nameInputRef} placeholder="Nome" value={name} onChange={handleNameChange} />
                        <input type="email" placeholder="E-mail" value={email} onChange={handleEmailChange} />
                        <button type="submit" disabled={isSaving}>{isSaving ? 'Salvando...' : 'Salvar Alterações'}</button>
                    </form>
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<ProfilePage />)
