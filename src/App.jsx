import { useState, useRef, useCallback } from 'react'
import { useFireData } from './hooks/useFireData'
import FireMap from './components/Map'
import FireSidebar from './components/FireSidebar'
import FireNewsPanel from './components/FireNewsPanel'

export default function App() {
  const { perimeterData, hotspots, loading, error, lastUpdated, fireCount } = useFireData()
  const [selectedId, setSelectedId] = useState(null)
  const [flyToFire, setFlyToFire] = useState(null)
  const [newsFire, setNewsFire] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const onFireClickRef = useRef(null)
  onFireClickRef.current = useCallback(({ fireName, state }) => {
    setNewsFire({ fireName, state })
    setSidebarOpen(false)
  }, [])

  function handleSelectFire(fire, id) {
    setSelectedId(id)
    setFlyToFire(fire)
    setSidebarOpen(false)
  }

  return (
    <div className="app">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <FireSidebar
        perimeterData={perimeterData}
        fireCount={fireCount}
        lastUpdated={lastUpdated}
        selectedId={selectedId}
        onSelectFire={handleSelectFire}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="map-container">
        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner" />
            <div className="loading-text">Loading fire data...</div>
          </div>
        )}

        {error && !loading && (
          <div className="error-banner">
            Failed to load fire data: {error}
          </div>
        )}

        <FireMap
          perimeterData={perimeterData}
          hotspots={hotspots}
          flyToFire={flyToFire}
          onFireClickRef={onFireClickRef}
        />

        <button
          className="sidebar-toggle-btn"
          onClick={() => setSidebarOpen(true)}
          aria-label="Show fire list"
        >
          🔥 <span>{fireCount} Active Fire{fireCount !== 1 ? 's' : ''}</span>
        </button>

        {newsFire && (
          <FireNewsPanel
            fireName={newsFire.fireName}
            state={newsFire.state}
            onClose={() => setNewsFire(null)}
          />
        )}
      </div>
    </div>
  )
}
