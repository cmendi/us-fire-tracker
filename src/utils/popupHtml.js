import { parseFireProperties, formatAcres, formatContainment, formatDate, formatCause, formatState } from './fireUtils'

/**
 * Build popup HTML as a plain string — no React, no renderToStaticMarkup, nothing that can fail silently.
 */
export function buildPopupHtml(properties) {
  const { name, acres, containment, date, cause, state } = parseFireProperties(properties ?? {})
  const stateName = formatState(state)

  const rows = [
    stateName ? row('State', stateName) : '',
    row('Acres Burned',  formatAcres(acres)),
    row('Containment',   formatContainment(containment)),
    row('Last Updated',  formatDate(date)),
    row('Cause',         formatCause(cause)),
  ].join('')

  return `
    <div class="fire-popup">
      <div class="fire-popup-name">${esc(name)}</div>
      ${rows}
      <div class="fire-popup-news-hint">Click the fire outline to load latest news ↓</div>
    </div>
  `
}

function row(label, value) {
  return `
    <div class="fire-popup-row">
      <span class="fire-popup-label">${esc(label)}</span>
      <span class="fire-popup-value">${esc(value)}</span>
    </div>`
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
