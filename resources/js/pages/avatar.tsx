import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import { getErrorMessage, requireAuth } from '../api/_clientApi'
import { userApi } from '../api/userApi'
import { Header } from '../components/Header'

const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

function AvatarPage() {
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string>('')
    const [currentPhotoUrl, setCurrentPhotoUrl] = useState<string>('')
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [isUploading, setIsUploading] = useState<boolean>(false)
    const [error, setError] = useState<string>('')
    const [success, setSuccess] = useState<string>('')

    const loadCurrentPhoto = async (signal?: AbortSignal): Promise<void> => {
        setIsLoading(true)
        try {
            const blob = await userApi.fetchPictureBlob(signal)
            setCurrentPhotoUrl(URL.createObjectURL(blob))
        } catch (err: unknown) {
            if (!axios.isAxiosError(err) || err.response?.status !== 404) {
                setError(getErrorMessage(err))
            }
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (!requireAuth()) { return }
        const controller = new AbortController()
        loadCurrentPhoto(controller.signal)
        return () => controller.abort()
    }, [])

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setError('')
        setSuccess('')
        const file = event.target.files?.[0] ?? null
        if (!file) { setSelectedFile(null); setPreviewUrl(''); return }
        const dotIdx = file.name.lastIndexOf('.')
        const ext = dotIdx === -1 ? '' : file.name.slice(dotIdx).toLowerCase()
        if (!ALLOWED_EXTS.includes(ext)) {
            setSelectedFile(null)
            setPreviewUrl('')
            setError('Extensão inválida. Escolha jpg, jpeg, png, gif ou webp.')
            return
        }
        setSelectedFile(file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    const handleUpload = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault()
        if (!selectedFile) { setError('Selecione uma imagem válida antes de enviar.'); return }
        setIsUploading(true)
        setError('')
        try {
            await userApi.uploadPicture(selectedFile)
            setSuccess('Foto enviada e salva no volume com sucesso!')
            setSelectedFile(null)
            setPreviewUrl('')
            if (fileInputRef.current) { fileInputRef.current.value = '' }
            await loadCurrentPhoto()
        } catch (err: unknown) {
            setError(getErrorMessage(err))
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <>
            <Header current="/avatar" />
            <main className="container" style={{ maxWidth: 560 }}>
                <div className="card stack">
                    <h2>Minha Foto de Perfil (V4)</h2>
                    {isLoading && <p className="muted">Verificando foto atual...</p>}
                    {error && <p className="error">{error}</p>}
                    {success && <p className="success">{success}</p>}
                    {currentPhotoUrl && <img src={currentPhotoUrl} alt="Foto atual" style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: 12 }} />}
                    <form className="stack" onSubmit={handleUpload}>
                        <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp" onChange={handleFileChange} />
                        {previewUrl && <img src={previewUrl} alt="Preview" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 12, border: '2px solid #38bdf8' }} />}
                        <button type="submit" disabled={isUploading}>{isUploading ? 'Enviando...' : 'Enviar Foto'}</button>
                    </form>
                </div>
            </main>
        </>
    )
}

createRoot(document.getElementById('root')!).render(<AvatarPage />)
