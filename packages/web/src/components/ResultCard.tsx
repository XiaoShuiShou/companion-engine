import { useState } from 'react'
import type { SearchResult } from '@companion-engine/searcher'
import { getCardData } from '@companion-engine/sprites'

interface ResultCardProps {
  result: SearchResult
}

export function ResultCard({ result }: ResultCardProps) {
  const [copied, setCopied] = useState(false)
  const cardData = getCardData(result.bones)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.userId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // 备选方案
      const textarea = document.createElement('textarea')
      textarea.value = result.userId
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className={`result-card ${cardData.shiny ? 'shiny' : ''}`}>
      <div className="card-header">
        <span
          className="rarity-label"
          style={{ color: cardData.rarityColor }}
        >
          {cardData.rarityLabel}
        </span>
        {cardData.shiny && <span className="shiny-badge">✨ SHINY ✨</span>}
      </div>

      <div className="sprite-container">
        <pre className="sprite-preview">
          {cardData.sprite.join('\n')}
        </pre>
      </div>

      <div className="card-info">
        <div className="info-row">
          <span className="info-label">物种</span>
          <span className="info-value">{cardData.species}</span>
        </div>
        <div className="info-row">
          <span className="info-label">眼睛</span>
          <span className="info-value">{cardData.eye}</span>
        </div>
        {cardData.hat !== 'none' && (
          <div className="info-row">
            <span className="info-label">帽子</span>
            <span className="info-value">{cardData.hat}</span>
          </div>
        )}
      </div>

      <div className="stats-section">
        <h4>属性</h4>
        {cardData.stats.map((stat) => (
          <div key={stat.name} className="stat-row">
            <span className={`stat-name ${stat.isPeak ? 'peak' : stat.isDump ? 'dump' : ''}`}>
              {stat.name}
            </span>
            <span className="stat-bar">{stat.bar}</span>
            <span className="stat-value">{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="result-footer">
        <div className="attempts-info">
          找到！尝试 <strong>{result.attempts.toLocaleString()}</strong> 次， 耗时{' '}
          <strong>{(result.elapsedMs / 1000).toFixed(2)}s</strong>
        </div>

        <div className="user-id-section">
          <div className="user-id-label">UserId</div>
          <div className="user-id-value">{result.userId}</div>
          <button
            className={`btn-copy ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
          >
            {copied ? '已复制 ✓' : '复制'}
          </button>
        </div>
      </div>

      <style>{`
        .result-card {
          background: var(--bg-card);
          border-radius: 16px;
          padding: 24px;
          animation: cardAppear 0.5s ease-out;
        }

        .result-card.shiny {
          box-shadow: 0 0 30px rgba(234, 179, 8, 0.3);
        }

        .card-header {
          text-align: center;
          margin-bottom: 16px;
        }

        .rarity-label {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .shiny-badge {
          display: block;
          margin-top: 8px;
          color: var(--rarity-legendary);
          font-size: 12px;
        }

        .sprite-container {
          display: flex;
          justify-content: center;
          margin: 16px 0;
        }

        .sprite-preview {
          font-family: 'Courier New', Consolas, monospace;
          font-size: 12px;
          line-height: 1.3;
          color: var(--fg);
        }

        .card-info {
          border-top: 1px solid var(--border);
          padding-top: 16px;
          margin-top: 16px;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 4px 0;
        }

        .info-label {
          color: var(--fg-muted);
          font-size: 14px;
        }

        .info-value {
          font-weight: 500;
          font-size: 14px;
        }

        .stats-section {
          border-top: 1px solid var(--border);
          padding-top: 16px;
          margin-top: 16px;
        }

        .stats-section h4 {
          color: var(--fg-muted);
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .stat-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }

        .stat-name {
          width: 80px;
          font-size: 11px;
          color: var(--fg-muted);
        }

        .stat-name.peak {
          color: var(--success);
        }

        .stat-name.dump {
          color: var(--error);
        }

        .stat-bar {
          font-family: 'Courier New', Consolas, monospace;
          font-size: 8px;
          color: var(--accent);
        }

        .stat-value {
          width: 30px;
          text-align: right;
          font-size: 12px;
          font-weight: 500;
        }

        .result-footer {
          border-top: 1px solid var(--border);
          padding-top: 16px;
          margin-top: 16px;
        }

        .attempts-info {
          text-align: center;
          color: var(--fg-muted);
          font-size: 14px;
          margin-bottom: 16px;
        }

        .user-id-section {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--bg-input);
          padding: 8px 12px;
          border-radius: 8px;
        }

        .user-id-label {
          font-size: 12px;
          color: var(--fg-muted);
          flex-shrink: 0;
        }

        .user-id-value {
          flex: 1;
          font-family: 'Courier New', Consolas, monospace;
          font-size: 12px;
          word-break: break-all;
          color: var(--fg);
        }

        .btn-copy {
          padding: 6px 12px;
          background: var(--accent);
          color: white;
          border-radius: 4px;
          font-size: 12px;
          flex-shrink: 0;
        }

        .btn-copy.copied {
          background: var(--success);
        }
      `}</style>
    </div>
  )
}
