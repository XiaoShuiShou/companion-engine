import { useMemo } from 'react'
import { getSearchInfo, type SearchCriteria } from '@companion-engine/searcher'

interface ProbabilityDisplayProps {
  criteria: SearchCriteria
}

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'var(--difficulty-easy)',
  medium: 'var(--difficulty-medium)',
  hard: 'var(--difficulty-hard)',
  extreme: 'var(--difficulty-extreme)',
  impossible: 'var(--difficulty-impossible)',
}

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
  extreme: '极难',
  impossible: '几乎不可能',
}

export function ProbabilityDisplay({ criteria }: ProbabilityDisplayProps) {
  const info = useMemo(() => getSearchInfo(criteria), [criteria])

  const hasCriteria = Object.values(criteria).some((v) => v !== undefined)

  if (!hasCriteria) {
    return (
      <div className="probability-display empty">
        <p className="hint">选择搜索条件以查看概率信息</p>
      </div>
    )
  }

  return (
    <div className="probability-display">
      <div className="probability-row">
        <span className="label">概率</span>
        <span className="value">
          {info.probability > 0
            ? `${(info.probability * 100).toFixed(6)}%`
            : '0%'}
        </span>
      </div>

      <div className="probability-row">
        <span className="label">预期尝试</span>
        <span className="value">
          {info.expectedAttempts === Infinity
            ? '∞'
            : `~${info.expectedAttempts.toLocaleString()} 次`}
        </span>
      </div>

      <div className="probability-row">
        <span className="label">难度</span>
        <span
          className="difficulty-badge"
          style={{ background: DIFFICULTY_COLORS[info.difficulty] }}
        >
          {DIFFICULTY_LABELS[info.difficulty]}
        </span>
      </div>

      <p className="description">{info.description}</p>

      <style>{`
        .probability-display {
          background: var(--bg-card);
          border-radius: 12px;
          padding: 16px;
        }

        .probability-display.empty {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 120px;
        }

        .probability-display.empty .hint {
          color: var(--fg-muted);
          font-size: 14px;
        }

        .probability-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .probability-row:last-of-type {
          margin-bottom: 0;
        }

        .probability-row .label {
          color: var(--fg-muted);
          font-size: 14px;
        }

        .probability-row .value {
          font-weight: 500;
          font-size: 14px;
        }

        .difficulty-badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
        }

        .description {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--border);
          color: var(--fg-muted);
          font-size: 12px;
        }
      `}</style>
    </div>
  )
}
