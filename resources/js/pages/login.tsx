import { ChangeEvent, FormEvent, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { authApi } from '../api/authApi'
import { getErrorMessage } from '../api/_clientApi'

function LoginPage() {
    const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false)
    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('teste@treinosquad.com')
    const [password, setPassword] = useState<string>('123456')
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>('')
    const [success, setSuccess] = useState<string>('')

    const handleNameChange = (e: ChangeEvent<HTMLInputElement>): void => setName(e.target.value)
    const handleEmailChange = (e: ChangeEvent<HTMLInputElement>): void => setEmail(e.target.value)
    const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>): void => setPassword(e.target.value)
    const handleToggleMode = (): void => { setIsRegisterMode((prev) => !prev); setError(''); setSuccess('') }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        setError('')
        setSuccess('')
        if (!email.trim() || password.length < 6 || (isRegisterMode && !name.trim())) {
            setError('Preencha todos os campos (senha com no mínimo 6 caracteres).')
            return
        }
        setIsLoading(true)
        try {
            if (isRegisterMode) {
                await authApi.register({ name, email, password })
            }
            const { token } = await authApi.login(email, password)
            document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Strict`
            setSuccess('Autenticado! Entrando no TreinoSquad...')
            window.location.href = '/users'
        } catch (err: unknown) {
            setError(getErrorMessage(err))
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="container" style={{ maxWidth: 440 }}>
            <div className="card stack">
                <h1>{isRegisterMode ? 'Criar Conta · TreinoSquad' : 'Entrar · TreinoSquad'}</h1>
                <p className="muted">Sessão segura via cookie auth_token (JWT).</p>
                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}
                <form className="stack" onSubmit={handleSubmit}>
                    {isRegisterMode && <input placeholder="Seu nome" value={name} onChange={handleNameChange} />}
                    <input type="email" placeholder="E-mail" value={email} onChange={handleEmailChange} />
                    <input type="password" placeholder="Senha" value={password} onChange={handlePasswordChange} />
                    <button type="submit" disabled={isLoading}>{isLoading ? 'Aguarde...' : isRegisterMode ? 'Cadastrar e Entrar' : 'Entrar'}</button>
                </form>
                <button type="button" className="secondary" onClick={handleToggleMode}>
                    {isRegisterMode ? 'Já tenho conta (ir para Login)' : 'Não tem conta? Cadastre-se'}
                </button>
            </div>
        </main>
    )
}

createRoot(document.getElementById('root')!).render(<LoginPage />)
