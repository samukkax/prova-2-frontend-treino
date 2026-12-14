import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { getErrorMessage } from '../api/_clientApi'

export function useAxios<T>(fetcher: (signal: AbortSignal) => Promise<T>, deps: unknown[] = []) {
    const [data, setData] = useState<T | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')
    const [reloadTick, setReloadTick] = useState<number>(0)

    const reload = useCallback(() => setReloadTick((prev) => prev + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError('')
        fetcher(controller.signal)
            .then((result) => setData(result))
            .catch((err: unknown) => {
                if (axios.isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err))
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            })
        return () => controller.abort()
    }, [reloadTick, ...deps])

    return { data, isLoading, error, reload }
}
