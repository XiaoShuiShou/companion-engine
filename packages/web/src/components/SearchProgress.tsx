interface SearchProgressProps {
  isSearching: boolean
  attempts: number
  elapsedMs: number
  expectedAttempts: number
  onCancel: () => void
}

export function SearchProgress({
  isSearching,
  attempts,
  elapsedMs,
  expectedAttempts,
  onCancel,
}: SearchProgressProps) {
  if (!isSearching) return null

  const progress = expectedAttempts === Infinity ? 0 : Math.min((attempts / expectedAttempts) * 100, 100)
  const rate = elapsedMs > 0 ? Math.round(attempts / (elapsedMs / 1000)) : 0

  return (
    <div className="search-progress">
      <div className="progress-header">
        <span className="status">搜索中...</span>
        <span className="rate">{rate.toLocaleString()} 次/秒</span>
      </div>

      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="progress-stats">
        <div className="stat">
          <span className="stat-label">尝试次数</span>
          <span className="stat-value">{attempts.toLocaleString()}</span>
        </div>
        <div className="stat">
          <span className="stat-label">已用时间</span>
          <span className="stat-value">{(elapsedMs / 1000).toFixed(2)}s</span>
        </div>
        <div className="stat">
          <span className="stat-label">进度</span>
          <span className="stat-value">{progress.toFixed(1)}%</span>
        </div>
      </div>

      <button className="btn-danger" onClick={onCancel}>
        取消搜索
      </button>

      <style>{`
        .search-progress {
          background: var(--bg-card);
          border-radius: 12px;
          padding: 16px;
        }

        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .progress-header .status {
          font-weight: 500;
          color: var(--accent);
        }

        .progress-header .rate {
          color: var(--fg-muted);
          font-size: 14px;
        }

        .progress-stats {
          display: flex;
          gap: 24px;
          margin-top: 12px;
          margin-bottom: 16px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-label {
          font-size: 12px;
          color: var(--fg-muted);
        }

        .stat-value {
          font-size: 16px;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}
