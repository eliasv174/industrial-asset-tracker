import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Circle, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Checklist from './components/Checklist';
import AssetForm from './components/AssetForm';
import Sidebar from './components/Sidebar';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const greenIcon = new L.Icon({ ...L.Icon.Default.prototype.options, iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png' });
const redIcon = new L.Icon({ ...L.Icon.Default.prototype.options, iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png' });

function isVencido(ultimaFecha, frecuencia) {
  if (!ultimaFecha || !frecuencia) return false;
  return (new Date(ultimaFecha).getTime() + frecuencia * 86400000) < Date.now();
}

function MapEffects({ center }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, map.getZoom(), { duration: 1.5 }); }, [center, map]);
  return null;
}

function MapEventsListener({ onRightClick }) {
  useMapEvents({ contextmenu(e) { onRightClick(e.latlng); } });
  return null;
}

function App() {
  const [activos, setActivos] = useState([]);
  const [mapCenter, setMapCenter] = useState([14.63, -90.50]);
  const [modoCercanos, setModoCercanos] = useState(false);
  const [geofenceCenter, setGeofenceCenter] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  
  const [formState, setFormState] = useState({ isOpen: false, isEditing: false, asset: null, latLng: null });
  const [radio, setRadio] = useState(15);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isSidebarOpen, setIsSidebarOpen] = useState(!isMobile);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setIsSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const cargarActivos = useCallback(() => {
    fetch('/api/activos').then(res => res.json()).then(data => { setActivos(data); setModoCercanos(false); }).catch(console.error);
  }, []);

  const buscarMantenimientosCercanos = (searchRadio, lat, lng) => {
    fetch(`/api/mantenimientos-cercanos?lat=${lat}&lng=${lng}&radio=${searchRadio}`)
      .then(res => res.json()).then(data => {
        setActivos(data); setModoCercanos(true); setGeofenceCenter([lat, lng]); setMapCenter([lat, lng]);
      });
  };

  const geolocateAndSearch = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude, lng = pos.coords.longitude;
          setUserLocation([lat, lng]); buscarMantenimientosCercanos(radio, lat, lng);
        }, () => alert("Obtención GPS Fallida.")
      );
    }
  };

  const handleQuickAdd = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude, lng = pos.coords.longitude;
          setUserLocation([lat, lng]); setMapCenter([lat, lng]);
          setFormState({ isOpen: true, isEditing: false, asset: null, latLng: { lat, lng } });
        }, () => alert("Fallo en captura rápida.")
      );
    }
  };

  useEffect(() => { cargarActivos(); }, [cargarActivos]);

  const saveAsset = (payload) => {
    const url = formState.isEditing ? `/api/activos/${formState.asset.id}` : '/api/activos';
    fetch(url, { method: formState.isEditing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(res => res.json()).then(data => {
        if (!data.error) {
          setFormState({ isOpen: false, isEditing: false, asset: null, latLng: null });
          modoCercanos && userLocation ? buscarMantenimientosCercanos(radio, userLocation[0], userLocation[1]) : cargarActivos();
        }
      });
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Eliminar activo permanentemente?')) {
      fetch(`/api/activos/${id}`, { method: 'DELETE' }).then(() => modoCercanos && userLocation ? buscarMantenimientosCercanos(radio, userLocation[0], userLocation[1]) : cargarActivos());
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', fontFamily: 'sans-serif', overflow: 'hidden', margin: 0 }}>
      {/* Añadido minWidth a Sidebar para evitar compresión y removido 100vw que rompe pantallas */}
      <Sidebar activos={activos} radio={radio} setRadio={setRadio} onSearchLocation={geolocateAndSearch} forceReloadAssets={cargarActivos} isMobile={isMobile} isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div style={{ flex: 1, position: 'relative' }}>
        {formState.isOpen && (
           <AssetForm isEditing={formState.isEditing} initialData={formState.asset} latLng={formState.latLng} onCancel={() => setFormState({...formState, isOpen: false})} onSave={saveAsset} />
        )}
        
        <div style={{ position: 'absolute', top: '15px', right: '15px', zIndex: 1000, display: 'flex', gap: '10px' }}>
          {isMobile && (
             <button onClick={() => setIsSidebarOpen(true)} style={{ padding: '8px 15px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.3)', fontWeight: 'bold' }}>
               ☰ Menú
             </button>
          )}
          <button onClick={cargarActivos} style={{ padding: '8px 15px', background: 'white', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
            Restablecer Vista Global
          </button>
        </div>

        <div style={{ position: 'absolute', bottom: '30px', right: '30px', zIndex: 1000 }}>
          <button onClick={handleQuickAdd} title="Capturar en Lugar (GPS)" style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#27ae60', color: 'white', border: 'none', fontSize: '24px', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }}>
            🎯
          </button>
        </div>

        <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
          <MapEffects center={mapCenter} />
          <MapEventsListener onRightClick={l => setFormState({ isOpen: true, isEditing: false, asset: null, latLng: l })} />
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {modoCercanos && geofenceCenter && <Circle center={geofenceCenter} radius={radio * 1000} pathOptions={{ color: '#e74c3c', fillColor: '#e74c3c', fillOpacity: 0.1, weight: 1 }} />}
          {userLocation && <CircleMarker center={userLocation} radius={8} pathOptions={{ color: '#3498db', fillColor: '#3498db', fillOpacity: 1 }}><Popup>Posición Técnico</Popup></CircleMarker>}

          {activos.map(a => {
            if (!a.coords) return null;
            const c = JSON.parse(a.coords);
            const v = isVencido(a.ultima_fecha_manto, a.frecuencia_dias);
            return (
               <Marker key={a.id} position={[c.coordinates[1], c.coordinates[0]]} icon={v ? redIcon : greenIcon}>
                 <Popup minWidth={300}>
                   <div style={{ padding: '5px' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                       <b style={{color: '#2980b9'}}>{a.nombre}</b>
                       <div>
                         <button onClick={() => setFormState({isOpen:true, isEditing:true, asset: a, latLng:null})} style={{cursor:'pointer', border:'none', background:'none'}}>✏️</button>
                         <button onClick={() => handleDelete(a.id)} style={{cursor:'pointer', border:'none', background:'none'}}>🗑️</button>
                       </div>
                     </div>
                     <p style={{ margin: '5px 0', fontSize: '0.9em' }}><strong>Industria:</strong> {a.categoria_cliente}</p>
                     
                     {a.actividad_asignada ? (
                        <div style={{ background: '#f8f9fa', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7', marginBottom: '8px' }}>
                          <small style={{display:'block', color: '#8e44ad', fontWeight: 'bold'}}>{a.actividad_asignada}</small>
                          <small style={{display:'block', color: '#2c3e50'}}>
                            ✔ Progreso: {a.tareas_completadas}/{a.tareas_total} Tareas
                          </small>
                        </div>
                     ) : (
                        <small style={{display:'block', color: '#7f8c8d', marginBottom: '8px'}}>Sin plantilla asignada.</small>
                     )}

                     <small style={{ color: v ? '#c0392b' : '#27ae60' }}>Último Mant.: {new Date(a.ultima_fecha_manto).toLocaleDateString()}</small>
                     <Checklist activoId={a.id} onTaskUpdated={cargarActivos} />
                   </div>
                 </Popup>
               </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;
