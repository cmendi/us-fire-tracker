/**
 * Format acres with comma separators, e.g. 12345.6 → "12,346 acres"
 */
export function formatAcres(acres) {
  if (acres == null || isNaN(acres)) return 'Unknown'
  return Math.round(acres).toLocaleString() + ' acres'
}

/**
 * Format a containment percentage, e.g. 45 → "45%", null → "Unknown"
 */
export function formatContainment(pct) {
  if (pct == null || pct === '' || isNaN(Number(pct))) return 'Unknown'
  return `${Math.round(Number(pct))}%`
}

/**
 * Format an ISO date string or epoch ms to a readable local date/time
 */
export function formatDate(value) {
  if (!value) return 'Unknown'
  const d = new Date(typeof value === 'number' ? value : value)
  if (isNaN(d.getTime())) return 'Unknown'
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Normalize a fire cause string
 */
export function formatCause(cause) {
  if (!cause || cause.trim() === '' || cause === 'Unknown') return 'Unknown'
  return cause.trim()
}

// Maps "US-CA" → "California", "US-MT" → "Montana", etc.
const STATE_NAMES = {
  'US-AL':'Alabama','US-AK':'Alaska','US-AZ':'Arizona','US-AR':'Arkansas',
  'US-CA':'California','US-CO':'Colorado','US-CT':'Connecticut','US-DE':'Delaware',
  'US-FL':'Florida','US-GA':'Georgia','US-HI':'Hawaii','US-ID':'Idaho',
  'US-IL':'Illinois','US-IN':'Indiana','US-IA':'Iowa','US-KS':'Kansas',
  'US-KY':'Kentucky','US-LA':'Louisiana','US-ME':'Maine','US-MD':'Maryland',
  'US-MA':'Massachusetts','US-MI':'Michigan','US-MN':'Minnesota','US-MS':'Mississippi',
  'US-MO':'Missouri','US-MT':'Montana','US-NE':'Nebraska','US-NV':'Nevada',
  'US-NH':'New Hampshire','US-NJ':'New Jersey','US-NM':'New Mexico','US-NY':'New York',
  'US-NC':'North Carolina','US-ND':'North Dakota','US-OH':'Ohio','US-OK':'Oklahoma',
  'US-OR':'Oregon','US-PA':'Pennsylvania','US-RI':'Rhode Island','US-SC':'South Carolina',
  'US-SD':'South Dakota','US-TN':'Tennessee','US-TX':'Texas','US-UT':'Utah',
  'US-VT':'Vermont','US-VA':'Virginia','US-WA':'Washington','US-WV':'West Virginia',
  'US-WI':'Wisconsin','US-WY':'Wyoming',
}

/**
 * Format a state code like "US-CA" → "California"
 */
export function formatState(code) {
  if (!code) return null
  return STATE_NAMES[code] || code.replace('US-', '')
}

/**
 * Extract useful fields from an ESRI USA_Wildfires_v1 perimeter feature's properties
 * Layer 1 fields: IncidentName, GISAcres, PolygonDateTime, CreateDate, DateCurrent, Label, IrwinID
 */
export function parseFireProperties(props) {
  return {
    name: props.IncidentName || props.Label || props.ComplexName || 'Unnamed Fire',
    acres: props.GISAcres ?? props.DailyAcres ?? props.CalculatedAcres ?? null,
    containment: props.PercentContained ?? null,
    date: props.PolygonDateTime ?? props.DateCurrent ?? props.CreateDate ?? null,
    cause: props.FireCause ?? null,
    state: props.POOState ?? null,
    irwinId: props.IRWINID ?? props.IrwinID ?? props.GlobalID ?? null,
  }
}

/**
 * Parse NASA FIRMS CSV rows into hotspot objects
 * Expected columns: latitude, longitude, bright_ti4, frp, acq_date, acq_time, confidence
 */
export function parseFirmsRow(row) {
  const lat = parseFloat(row.latitude)
  const lng = parseFloat(row.longitude)
  if (isNaN(lat) || isNaN(lng)) return null
  return {
    lat,
    lng,
    frp: parseFloat(row.frp) || 0,
    confidence: row.confidence || 'n',
    date: row.acq_date || '',
    time: row.acq_time || '',
  }
}
