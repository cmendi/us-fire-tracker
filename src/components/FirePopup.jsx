import { parseFireProperties, formatAcres, formatContainment, formatDate, formatCause, formatState } from '../utils/fireUtils'

export default function FirePopup({ properties }) {
  const { name, acres, containment, date, cause, state } = parseFireProperties(properties)
  const stateName = formatState(state)

  return (
    <div className="fire-popup">
      <div className="fire-popup-name">{name}</div>

      {stateName && (
        <div className="fire-popup-row">
          <span className="fire-popup-label">State</span>
          <span className="fire-popup-value">{stateName}</span>
        </div>
      )}

      <div className="fire-popup-row">
        <span className="fire-popup-label">Acres Burned</span>
        <span className="fire-popup-value">{formatAcres(acres)}</span>
      </div>

      <div className="fire-popup-row">
        <span className="fire-popup-label">Containment</span>
        <span className="fire-popup-value">{formatContainment(containment)}</span>
      </div>

      <div className="fire-popup-row">
        <span className="fire-popup-label">Last Updated</span>
        <span className="fire-popup-value">{formatDate(date)}</span>
      </div>

      <div className="fire-popup-row">
        <span className="fire-popup-label">Cause</span>
        <span className="fire-popup-value">{formatCause(cause)}</span>
      </div>

      <div className="fire-popup-news-hint">
        Click the fire outline to load latest news ↓
      </div>
    </div>
  )
}
