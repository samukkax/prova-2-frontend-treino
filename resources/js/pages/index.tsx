import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { hasAuthCookie } from '../api/_clientApi'

function IndexRedirect() {
    useEffect(() => {
        window.location.href = hasAuthCookie() ? '/users' : '/login'
    }, [])

    return <main className="container"><p className="muted">Redirecionando para o TreinoSquad...</p></main>
}

createRoot(document.getElementById('root')!).render(<IndexRedirect />)
