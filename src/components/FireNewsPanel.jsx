import { useState, useEffect, useRef } from 'react'
import { fetchFireNews, timeAgo } from '../utils/newsUtils'

const POLL_INTERVAL = 2 * 60 * 1000 // 2 minutes

export default function FireNewsPanel({ fireName, state, onClose }) {
  const [articles, setArticles] = useState(null) // null = loading
  const [lastFetched, setLastFetched] = useState(null)
  const pollRef = useRef(null)

  useEffect(() => {
    if (!fireName) return

    setArticles(null) // reset to loading state on new fire

    async function load() {
      const { articles: result } = await fetchFireNews(fireName, state)
      setArticles(result)
      setLastFetched(new Date())
    }

    load()
    pollRef.current = setInterval(load, POLL_INTERVAL)


    return () => clearInterval(pollRef.current)
  }, [fireName, state])

  if (!fireName) return null

  return (
    <div className="news-panel">
      <div className="news-panel-header">
        <div className="news-panel-title">
          <span className="news-panel-fire-icon">🔥</span>
          <span>{fireName}</span>
          <span className="news-panel-label">— Latest News</span>
        </div>
        <button className="news-panel-close" onClick={onClose} aria-label="Close">✕</button>
      </div>

      <div className="news-panel-body">
        {articles === null && (
          <div className="news-panel-loading">
            <div className="news-panel-spinner" />
            Searching for articles…
          </div>
        )}

        {articles !== null && articles.length === 0 && (
          <div className="news-panel-empty">
            No news articles found for <strong>{fireName}</strong> in the last 48 hours.
            This may be a prescribed burn or a fire without recent media coverage.
          </div>
        )}

        {articles !== null && articles.length > 0 && (
          <div className="news-panel-articles">
            {articles.map((a, i) => (
              <a
                key={i}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="news-panel-article"
              >
                <div className="news-panel-article-title">{a.title}</div>
                <div className="news-panel-article-meta">
                  <span className="news-panel-source">{a.source}</span>
                  <span className="news-panel-dot">·</span>
                  <span className="news-panel-time">{timeAgo(a.publishedAt)}</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {lastFetched && (
        <div className="news-panel-footer">
          <span className="refresh-indicator" />
          Updated {timeAgo(lastFetched.toISOString())} · Auto-refreshes every 2 min
        </div>
      )}
    </div>
  )
}
