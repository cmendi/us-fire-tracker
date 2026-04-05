import { useState, useEffect, useCallback } from 'react'
import Papa from 'papaparse'
import { parseFirmsRow } from '../utils/fireUtils'

const BASE = 'https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/USA_Wildfires_v1/FeatureServer'

// Layer 1 — polygon perimeters (geometry + basic fields)
const PERIMETER_URL =
  `${BASE}/1/query?where=1%3D1&outFields=IncidentName,GISAcres,PolygonDateTime,CreateDate,DateCurrent,Label,ComplexName,IrwinID&f=geojson&resultRecordCount=2000`

// Layer 0 — incidents (state, cause, containment, daily acres) — no geometry needed
const INCIDENT_URL =
  `${BASE}/0/query?where=1%3D1&outFields=IrwinID,IncidentName,POOState,FireCause,PercentContained,DailyAcres&f=json&resultRecordCount=2000`

const REFRESH_INTERVAL = 5 * 60 * 1000

export function useFireData() {
  const [perimeterData, setPerimeterData] = useState(null)
  const [hotspots, setHotspots] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchPerimeters = useCallback(async () => {
    const [perimRes, incidentRes] = await Promise.all([
      fetch(PERIMETER_URL),
      fetch(INCIDENT_URL),
    ])
    if (!perimRes.ok) throw new Error(`Perimeter fetch failed: ${perimRes.status}`)

    const perimData = await perimRes.json()

    // Normalize IrwinID: strip curly braces and lowercase
    // Polygon layer uses "{3DE0062D-...}" but incident layer uses "3de0062d-..."
    function normalizeId(id) {
      if (!id) return null
      return String(id).replace(/[{}]/g, '').toLowerCase().trim()
    }

    // Build a lookup map from normalized IrwinID → incident attributes
    // Incident layer field is IrwinID (mixed case in f=json response)
    const incidentMap = {}
    if (incidentRes.ok) {
      const incidentData = await incidentRes.json()
      for (const f of incidentData.features ?? []) {
        const attrs = f.attributes
        // Try both casings — layer 0 returns IrwinID in mixed case
        const rawId = attrs.IrwinID ?? attrs.IRWINID
        const byId = normalizeId(rawId)
        const byName = attrs.IncidentName
        if (byId)   incidentMap[byId]   = attrs
        if (byName) incidentMap[byName] = attrs
      }
    }

    // Merge incident data onto each perimeter feature
    // Perimeter layer returns IRWINID (all caps) in GeoJSON properties
    const features = (perimData.features ?? [])
      .filter(
        (f) =>
          f?.geometry != null &&
          f.geometry.type != null &&
          Array.isArray(f.geometry.coordinates) &&
          f.geometry.coordinates.length > 0
      )
      .map((f) => {
        const props = f.properties ?? {}
        // Try IRWINID (caps, actual field name) then IrwinID (legacy) then IncidentName
        const rawId = props.IRWINID ?? props.IrwinID
        const incident =
          incidentMap[normalizeId(rawId)] ||
          incidentMap[props.IncidentName] ||
          {}
        return {
          ...f,
          properties: {
            ...props,
            POOState: incident.POOState ?? null,
            FireCause: incident.FireCause ?? props.FireCause ?? null,
            PercentContained: incident.PercentContained ?? null,
            DailyAcres: incident.DailyAcres ?? null,
          },
        }
      })

    return { ...perimData, features }
  }, [])

  const fetchHotspots = useCallback(async () => {
    const key = import.meta.env.VITE_FIRMS_MAP_KEY
    if (!key || key === 'your_nasa_firms_key_here') return []
    const res = await fetch(
      `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${key}/VIIRS_SNPP_NRT/USA/1`
    )
    if (!res.ok) return []
    const text = await res.text()
    const { data } = Papa.parse(text, { header: true, skipEmptyLines: true })
    return data.map(parseFirmsRow).filter(Boolean)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const [perims, spots] = await Promise.all([fetchPerimeters(), fetchHotspots()])
      setPerimeterData(perims)
      setHotspots(spots)
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [fetchPerimeters, fetchHotspots])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [refresh])

  const fireCount = perimeterData?.features?.length ?? 0

  return { perimeterData, hotspots, loading, error, lastUpdated, fireCount }
}
