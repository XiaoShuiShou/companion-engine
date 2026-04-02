import { useState } from 'react'
import type { SearchCriteria } from '@companion-engine/core'
import { SearchForm } from './components/SearchForm'
import { ProbabilityDisplay } from './components/ProbabilityDisplay'
import { SearchProgress } from './components/SearchProgress'
import { ResultCard } from './components/ResultCard'
import { useSearch } from './hooks/useSearch'

function App() {
  const [criteria, setCriteria] = useState<SearchCriteria>({})
  const {
    isSearching,
    progress,
    result,
    error,
    searchInfo,
    startSearch,
    cancelSearch,
    reset,
  } = useSearch()

  const handleStartSearch = () => {
    startSearch(criteria)
  }

  const handleReset = () => {
    reset()
    setCriteria({})
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Companion Engine</h1>
        <p className="app-subtitle">确定性 ASCII 宠物搜索</p>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <section className="panel-section">
            <h2 className="section-title">搜索条件</h2>
            <SearchForm
              criteria={criteria}
              onChange={setCriteria}
              isSearching={isSearching}
            />
            <div className="action-buttons">
              <button
                className="btn-primary"
                onClick={handleStartSearch}
                disabled={isSearching}
              >
                {isSearching ? '搜索中...' : '开始搜索'}
              </button>
              <button
                className="btn-secondary"
                onClick={handleReset}
                disabled={isSearching}
              >
                重置
              </button>
            </div>
          </section>

          <section className="panel-section">
            <h2 className="section-title">概率信息</h2>
            <ProbabilityDisplay criteria={criteria} />
          </section>
        </div>

        <div className="right-panel">
          {isSearching && progress && searchInfo && (
            <section className="panel-section">
              <h2 className="section-title">搜索进度</h2>
              <SearchProgress
                isSearching={isSearching}
                attempts={progress.attempts}
                elapsedMs={progress.elapsedMs}
                expectedAttempts={searchInfo.expectedAttempts}
                onCancel={cancelSearch}
              />
            </section>
          )}

          {error && (
            <section className="panel-section error-section">
              <h2 className="section-title">错误</h2>
              <p className="error-message">{error.message}</p>
            </section>
          )}

          {result && (
            <section className="panel-section">
              <h2 className="section-title">搜索结果</h2>
              <ResultCard result={result} />
            </section>
          )}

          {!isSearching && !result && !error && (
            <section className="panel-section placeholder-section">
              <div className="placeholder-content">
                <p>选择搜索条件，然后点击「开始搜索」</p>
                <p className="placeholder-hint">
                  系统会随机生成 userId，直到找到匹配的宠物
                </p>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>灵感来源于 Claude Code Buddy System</p>
      </footer>

      <style>{`
        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .app-header {
          text-align: center;
          padding: 24px 16px;
          border-bottom: 1px solid var(--border);
        }

        .app-title {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 8px;
          background: linear-gradient(135deg, var(--accent), var(--rarity-epic));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .app-subtitle {
          color: var(--fg-muted);
          font-size: 14px;
        }

        .app-main {
          flex: 1;
          display: flex;
          gap: 24px;
          padding: 24px;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }

        .left-panel {
          width: 320px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .right-panel {
          flex: 1;
          min-width: 0;
        }

        .panel-section {
          background: var(--bg-card);
          border-radius: 16px;
          padding: 20px;
        }

        .section-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--fg-muted);
          margin-bottom: 16px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .action-buttons {
          display: flex;
          gap: 12px;
          margin-top: 20px;
        }

        .action-buttons button {
          flex: 1;
        }

        .error-section {
          border: 1px solid var(--error);
        }

        .error-message {
          color: var(--error);
          font-size: 14px;
        }

        .placeholder-section {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
        }

        .placeholder-content {
          text-align: center;
          color: var(--fg-muted);
        }

        .placeholder-content p {
          margin-bottom: 8px;
        }

        .placeholder-hint {
          font-size: 12px;
          opacity: 0.7;
        }

        .app-footer {
          text-align: center;
          padding: 16px;
          color: var(--fg-muted);
          font-size: 12px;
          border-top: 1px solid var(--border);
        }

        @media (max-width: 768px) {
          .app-main {
            flex-direction: column;
            padding: 16px;
          }

          .left-panel {
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}

export default App
