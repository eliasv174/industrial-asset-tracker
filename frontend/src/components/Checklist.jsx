import React, { useEffect, useState } from 'react';

const Checklist = ({ activoId, onTaskUpdated }) => {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/activos/${activoId}/tareas`)
      .then(res => res.json())
      .then(data => {
        setTareas(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching tasks:", err);
        setLoading(false);
      });
  }, [activoId]);

  const toggleTarea = (tareaId, currentStatus) => {
    const newStatus = !currentStatus;
    
    // Optimizacion UI (Update local state first)
    setTareas(prev => prev.map(t => t.id === tareaId ? { ...t, completada: newStatus } : t));

    fetch(`/api/tareas/${tareaId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completada: newStatus })
    })
    .then(res => res.json())
    .then(data => {
      if (data.autocompleted) {
        alert(data.message);
      }
      if (onTaskUpdated) onTaskUpdated();
    })
    .catch(err => {
      console.error("Error updating task:", err);
      // Revertir si hay error
      setTareas(prev => prev.map(t => t.id === tareaId ? { ...t, completada: currentStatus } : t));
    });
  };

  if (loading) return <div>Cargando tareas...</div>;

  if (tareas.length === 0) return <div>No hay tareas de mantenimiento asignadas.</div>;

  return (
    <div style={{ marginTop: '10px' }}>
      <h4 style={{ margin: '5px 0', borderBottom: '1px solid #ccc', paddingBottom: '3px' }}>Checklist de Mantenimiento</h4>
      <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
        {tareas.map(tarea => (
          <li key={tarea.id} style={{ marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
            <input 
              type="checkbox" 
              checked={tarea.completada} 
              onChange={() => toggleTarea(tarea.id, tarea.completada)} 
              id={`tarea-${tarea.id}`}
              style={{ marginRight: '8px', cursor: 'pointer' }}
            />
            <label 
              htmlFor={`tarea-${tarea.id}`}
              style={{ 
                cursor: 'pointer',
                textDecoration: tarea.completada ? 'line-through' : 'none',
                color: tarea.completada ? '#7f8c8d' : '#2c3e50',
                fontSize: '0.9rem'
              }}
            >
              {tarea.descripcion} <span style={{ fontSize: '0.7em', color: '#bdc3c7' }}>[{tarea.prioridad}]</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Checklist;
