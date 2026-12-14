import { authApi } from '../api/authApi'

type HeaderProps = {
    current: string
}

const LINKS = [
    { href: '/users', label: 'Atletas (V2)' },
    { href: '/profile', label: 'Perfil (V3)' },
    { href: '/avatar', label: 'Foto (V4)' },
    { href: '/workouts', label: 'Treinos (V5)' },
    { href: '/groups', label: 'Grupos (V6)' },
    { href: '/my-groups', label: 'Meus Grupos (V7)' },
    { href: '/search', label: 'Busca (V8)' },
    { href: '/chat', label: 'Chat (V9)' }
]

export function Header({ current }: HeaderProps) {
    const handleLogout = async (): Promise<void> => {
        await authApi.logout().catch(() => undefined)
        window.location.href = '/login'
    }

    return (
        <header className="nav">
            <span className="nav-brand">TreinoSquad</span>
            <nav className="nav-links">
                {LINKS.map((link) => (
                    <a key={link.href} href={link.href} style={{ fontWeight: current === link.href ? 700 : 400 }}>
                        {link.label}
                    </a>
                ))}
                <button type="button" className="secondary" onClick={handleLogout}>Sair</button>
            </nav>
        </header>
    )
}
