import { useMemo } from 'react'
import { parseFireProperties, formatAcres, formatContainment } from '../utils/fireUtils'

export default function FireSidebar({
  perimeterData,
  fireCount,
  lastUpdated,
  selectedId,
  onSelectFire,
  isOpen,
  onClose,
}) {
  const fires = useMemo(() => {
    if (!perimeterData?.features) return []

    return perimeterData.features
      .map((f) => {
        const props = parseFireProperties(f.properties)
        return { ...props, feature: f }
      })
      .sort((a, b) => (b.acres ?? 0) - (a.acres ?? 0))
  }, [perimeterData])

  const lastUpdatedStr = lastUpdated
    ? lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : '—'

  return (
    <div className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      <div className="sidebar-header">
        <div>
          <div className="sidebar-title">
            Active Fires
            <span className="fire-count-badge">{fireCount}</span>
          </div>
          <div className="sidebar-subtitle">United States — real-time perimeters</div>
        </div>
        <button className="sidebar-close-btn" onClick={onClose} aria-label="Close sidebar">✕</button>
      </div>

      <div className="sidebar-list">
        {fires.length === 0 && (
          <div style={{ padding: '20px 16px', color: '#555', fontSize: 13 }}>
            No active fire perimeters found.
          </div>
        )}
        {fires.map((fire, i) => {
          const id = fire.irwinId ?? fire.name + i
          const isSelected = selectedId === id
          return (
            <div
              key={id}
              className={`fire-item${isSelected ? ' selected' : ''}`}
              onClick={() => onSelectFire(fire, id)}
            >
              <div className="fire-item-name">{fire.name}</div>
              <div className="fire-item-stats">
                <span className="fire-stat">
                  <strong>{formatAcres(fire.acres)}</strong>
                </span>
                {fire.containment != null && (
                  <span className="fire-stat contained">
                    <strong>{formatContainment(fire.containment)}</strong> contained
                  </span>
                )}
                {fire.state && (
                  <span className="fire-stat">{fire.state}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="sidebar-footer">
        <span className="refresh-indicator" />
        Last updated: {lastUpdatedStr} · Auto-refreshes every 5 min
      </div>
    </div>
  )
}
