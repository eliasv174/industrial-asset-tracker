import React, { useState, useEffect } from 'react';

const AssetForm = ({ isEditing, initialData, onSave, onCancel, latLng }) => {
  const [nombre, setNombre] = useState(initialData?.nombre || '');
  const [clienteId, setClienteId] = useState(initialData?.cliente_id || '');
  const [ultimaFechaManto, setUltimaFechaManto] = useState('');
  const [frecuenciaDias, setFrecuenciaDias] = useState(initialData?.frecuencia_dias || 30);
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    if (initialData?.ultima_fecha_manto) {
        const d = new Date(initialData.ultima_fecha_manto);
        const dateStr = d.toISOString().split('T')[0];
        setUltimaFechaManto(dateStr);
    } else {
        const d = new Date();
        const dateStr = d.toISOString().split('T')[0];
        setUltimaFechaManto(dateStr);
    }
    
    fetch('/api/clientes')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
           setClientes(data);
           if (!initialData?.cliente_id && data.length > 0) {
             setClienteId(data[0].id);
           }
        }
      })
      .catch(console.error);
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      nombre,
      cliente_id: Number(clienteId),
      lat: latLng ? latLng.lat : undefined,
      lon: latLng ? latLng.lng : undefined,
      ultima_fecha_manto: ultimaFechaManto,
      frecuencia_dias: Number(frecuenciaDias)
    };
    onSave(payload);
  };

  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
      background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      zIndex: 10000, width: '320px', color: '#2c3e50'
    }}>
      <h3 style={{ marginTop: 0 }}>{isEditing ? 'Editar Activo' : 'Nuevo Activo'}</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <div>
          <label style={{display: 'block', fontSize: '14px', marginBottom: '5px'}}>Nombre del equipo</label>
          <input 
            placeholder="Compresor 02..." 
            value={nombre} 
            onChange={e => setNombre(e.target.value)} 
            required 
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        
        {!isEditing && (
          <div>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '5px'}}>Cliente / Industria</label>
            <select 
              value={clienteId} 
              onChange={e => setClienteId(e.target.value)} 
              required 
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            >
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} ({c.industria})</option>)}
            </select>
          </div>
        )}
        
        <div>
          <label style={{display: 'block', fontSize: '14px', marginBottom: '5px'}}>Último Mantenimiento</label>
          <input 
            type="date" 
            value={ultimaFechaManto} 
            onChange={e => setUltimaFechaManto(e.target.value)} 
            required 
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>
        
        <div>
          <label style={{display: 'block', fontSize: '14px', marginBottom: '5px'}}>Frecuencia (días para próximo)</label>
          <input 
            type="number" 
            value={frecuenciaDias} 
            onChange={e => setFrecuenciaDias(e.target.value)} 
            required 
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
          <button type="button" onClick={onCancel} style={{ padding: '8px 12px', background: '#ecf0f1', color: '#2c3e50', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
          <button type="submit" style={{ padding: '8px 12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Guardar</button>
        </div>
      </form>
    </div>
  );
};

export default AssetForm;
