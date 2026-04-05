import { useEffect } from 'react'
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, useMap } from 'react-leaflet'
import { buildPopupHtml } from '../utils/popupHtml'

const FIRE_STYLE = {
  color: '#FF6B00',
  weight: 2,
  fillColor: '#FF6B00',
  fillOpacity: 0.2,
}

const FIRE_STYLE_HOVER = {
  color: '#FF6B00',
  weight: 3,
  fillColor: '#FF6B00',
  fillOpacity: 0.38,
}

function makeOnEachFeature(onFireClickRef) {
  return function onEachFeature(feature, layer) {
    const props = feature.properties ?? {}
    const fireName = props.IncidentName || props.Label || props.ComplexName || null
    const state = props.POOState ?? null

    const popupHtml = buildPopupHtml(props)
    layer.bindPopup(popupHtml, { maxWidth: 300 })

    layer.on({
      click() {
        if (fireName) onFireClickRef.current?.({ fireName, state })
      },
      mouseover(e) {
        e.target.setStyle(FIRE_STYLE_HOVER)
        e.target.bringToFront()
      },
      mouseout(e) {
        e.target.setStyle(FIRE_STYLE)
      },
    })
  }
}

function FlyToHandler({ target }) {
  const map = useMap()
  useEffect(() => {
    if (!target?.feature) return
    import('leaflet').then(({ default: L }) => {
      try {
        const layer = L.geoJSON(target.feature)
        const bounds = layer.getBounds()
        if (bounds.isValid()) {
          map.flyToBounds(bounds, { padding: [60, 60], duration: 1 })
        }
      } catch {
        // invalid geometry — ignore
      }
    })
  }, [target, map])
  return null
}

export default function FireMap({ perimeterData, hotspots, flyToFire, onFireClickRef }) {
  const geojsonKey = perimeterData
    ? String(perimeterData.features?.length ?? 0) + '-' +
      String(perimeterData.features?.[0]?.properties?.PolygonDateTime ?? '')
    : 'empty'

  const onEachFeature = makeOnEachFeature(onFireClickRef)

  return (
    <MapContainer
      center={[39.5, -98.35]}
      zoom={4}
      style={{ height: '100%', width: '100%', minHeight: 0 }}
      zoomControl
    >
      <TileLayer
        url="https://cartodb-basemaps-{s}.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
        subdomains="abcd"
        maxZoom={19}
      />

      {perimeterData && (
        <GeoJSON
          key={geojsonKey}
          data={perimeterData}
          style={() => FIRE_STYLE}
          onEachFeature={onEachFeature}
        />
      )}

      {hotspots.map((spot, i) => (
        <CircleMarker
          key={i}
          center={[spot.lat, spot.lng]}
          radius={4}
          pathOptions={{
            color: '#ff2200',
            fillColor: '#ff4400',
            fillOpacity: 0.85,
            weight: 1,
          }}
        >
          <Popup>
            <div style={{ fontSize: 12 }}>
              <strong style={{ color: '#cc2200' }}>Active Hotspot</strong>
              <br />Fire Radiative Power: {spot.frp.toFixed(1)} MW
              <br />Detected: {spot.date} {spot.time}
              <br />Confidence: {spot.confidence}
            </div>
          </Popup>
        </CircleMarker>
      ))}

      <FlyToHandler target={flyToFire} />
    </MapContainer>
  )
}
