import { useCallback, useRef, useState } from 'react'
import {
  type SearchCriteria,
  type SearchResult,
  searchAsync,
  getSearchInfo,
} from '@companion-engine/searcher'

export interface UseSearchReturn {
  isSearching: boolean
  progress: { attempts: number; elapsedMs: number } | null
  result: SearchResult | null
  error: Error | null
  searchInfo: ReturnType<typeof getSearchInfo> | null
  startSearch: (criteria: SearchCriteria) => void
  cancelSearch: () => void
  reset: () => void
}

export function useSearch(): UseSearchReturn {
  const [isSearching, setIsSearching] = useState(false)
  const [progress, setProgress] = useState<{ attempts: number; elapsedMs: number } | null>(null)
  const [result, setResult] = useState<SearchResult | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [searchInfo, setSearchInfo] = useState<ReturnType<typeof getSearchInfo> | null>(null)

  const abortControllerRef = useRef<AbortController | null>(null)

  const startSearch = useCallback((criteria: SearchCriteria) => {
    // 重置状态
    setResult(null)
    setError(null)
    setProgress({ attempts: 0, elapsedMs: 0 })
    setIsSearching(true)

    // 获取搜索信息
    const info = getSearchInfo(criteria)
    setSearchInfo(info)

    // 创建 AbortController
    abortControllerRef.current = new AbortController()
    const signal = abortControllerRef.current.signal

    // 开始搜索
    searchAsync(criteria, {
      maxAttempts: 100_000_000,
      batchSize: 5000,
      signal,
      onProgress: (attempts, elapsedMs) => {
        setProgress({ attempts, elapsedMs })
      },
    })
      .then((res) => {
        if (res && !signal.aborted) {
          setResult(res)
        }
      })
      .catch((err) => {
        if (!signal.aborted) {
          setError(err instanceof Error ? err : new Error(String(err)))
        }
      })
      .finally(() => {
        setIsSearching(false)
        setProgress(null)
      })
  }, [])

  const cancelSearch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsSearching(false)
    setProgress(null)
  }, [])

  const reset = useCallback(() => {
    cancelSearch()
    setResult(null)
    setError(null)
    setSearchInfo(null)
  }, [cancelSearch])

  return {
    isSearching,
    progress,
    result,
    error,
    searchInfo,
    startSearch,
    cancelSearch,
    reset,
  }
}
