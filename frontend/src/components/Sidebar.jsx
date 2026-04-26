import React, { useState, useEffect } from 'react';
import { Users, ClipboardList, Settings, ChevronDown, ChevronRight, PlusCircle, Link as LinkIcon, Edit, Trash2, ClipboardCheck } from 'lucide-react';

const AccordionItem = ({ title, icon, isOpen, onToggle, children }) => (
  <div style={{ marginBottom: '10px', background: '#f8f9fa', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
    <div
      style={{ display: 'flex', alignItems: 'center', padding: '12px 15px', cursor: 'pointer', background: isOpen ? '#e2e8f0' : 'transparent', fontWeight: 'bold', color: '#2c3e50' }}
      onClick={onToggle}
    >
      <span style={{ marginRight: '10px', display: 'flex', color: '#34495e' }}>{icon}</span>
      <span style={{ flex: 1 }}>{title}</span>
      {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
    </div>
    {isOpen && <div style={{ padding: '15px' }}>{children}</div>}
  </div>
);

const ClientForm = ({ initialData, onSave, onCancel }) => {
  const [nombre, setNombre] = useState(initialData?.nombre || '');
  const [industria, setIndustria] = useState(initialData?.industria || '');
  const [contacto, setContacto] = useState(initialData?.contacto || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre, industria, contacto });
  };

  return (
    <div style={{ padding: '15px', background: '#fff', border: '1px solid #ccc', borderRadius: '5px', marginBottom: '15px' }}>
      <h4 style={{ margin: '0 0 10px 0' }}>{initialData ? 'Editar Cliente' : 'Nuevo Cliente'}</h4>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <input placeholder="Nombre" value={nombre} onChange={e => setNombre(e.target.value)} required style={{ padding: '8px' }} />
        <input placeholder="Industria" value={industria} onChange={e => setIndustria(e.target.value)} required style={{ padding: '8px' }} />
        <input placeholder="Contacto (Email/Tel)" value={contacto} onChange={e => setContacto(e.target.value)} required style={{ padding: '8px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
          <button type="button" onClick={onCancel} style={{ padding: '6px 12px', cursor: 'pointer', border: '1px solid #ccc', background: '#ecf0f1' }}>Cancelar</button>
          <button type="submit" style={{ padding: '6px 12px', background: '#27ae60', color: 'white', border: 'none', cursor: 'pointer' }}>Guardar</button>
        </div>
      </form>
    </div>
  );
};

const TemplateForm = ({ onSave, onCancel }) => {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tareas, setTareas] = useState([{ descripcion: '', prioridad: 'Media' }]);

  const addTarea = () => setTareas([...tareas, { descripcion: '', prioridad: 'Media' }]);
  const updateTarea = (index, field, val) => {
    const newT = [...tareas];
    newT[index][field] = val;
    setTareas(newT);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ nombre, descripcion, tareas: tareas.filter(t => t.descripcion.trim() !== '') });
  };

  return (
    <div style={{ padding: '15px', background: '#fff', border: '1px solid #ccc', borderRadius: '5px', marginBottom: '15px' }}>
      <h4 style={{ margin: '0 0 10px 0' }}>Nueva Actividad Maestra</h4>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <input placeholder="Nombre Ej. Limpieza Mensual" value={nombre} onChange={e => setNombre(e.target.value)} required style={{ padding: '8px' }} />
        <textarea placeholder="Descripción General" value={descripcion} onChange={e => setDescripcion(e.target.value)} required style={{ padding: '8px', minHeight: '50px' }} />

        <strong style={{ fontSize: '0.9em', marginTop: '5px' }}>Tareas del Checklist:</strong>
        {tareas.map((t, i) => (
          <div key={i} style={{ display: 'flex', gap: '5px' }}>
            <input placeholder={`Paso ${i + 1}`} value={t.descripcion} onChange={e => updateTarea(i, 'descripcion', e.target.value)} style={{ padding: '5px', flex: 1 }} required />
            <select value={t.prioridad} onChange={e => updateTarea(i, 'prioridad', e.target.value)} style={{ padding: '5px' }}>
              <option>Alta</option><option>Media</option><option>Baja</option>
            </select>
          </div>
        ))}
        <button type="button" onClick={addTarea} style={{ padding: '5px', fontSize: '0.8em', background: '#ecf0f1', border: '1px dashed #7f8c8d' }}>+ Añadir Paso</button>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
          <button type="button" onClick={onCancel} style={{ padding: '6px 12px', cursor: 'pointer', border: '1px solid #ccc' }}>Cancelar</button>
          <button type="submit" style={{ padding: '6px 12px', background: '#2980b9', color: 'white', border: 'none', cursor: 'pointer' }}>Crear Plantilla</button>
        </div>
      </form>
    </div>
  );
};

const AssignForm = ({ clientes, templates, activos, onSave, onCancel }) => {
  const [clienteId, setClienteId] = useState('');
  const [activoId, setActivoId] = useState('');
  const [templateId, setTemplateId] = useState('');

  const filteredAssets = activos.filter(a => a.cliente_id === Number(clienteId));

  useEffect(() => {
    setActivoId('');
  }, [clienteId]);

  return (
    <div style={{ padding: '15px', background: '#fff', border: '1px solid #ccc', borderRadius: '5px', marginBottom: '15px' }}>
      <h4 style={{ margin: '0 0 10px 0' }}>Asignar Tareas a Activo</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <select value={clienteId} onChange={e => setClienteId(e.target.value)} style={{ padding: '8px' }}>
          <option value="">-- Elegir Cliente --</option>
          {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>

        <select value={activoId} onChange={e => setActivoId(e.target.value)} disabled={!clienteId} style={{ padding: '8px' }}>
          <option value="">-- Elegir Activo --</option>
          {filteredAssets.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
        </select>

        <select value={templateId} onChange={e => setTemplateId(e.target.value)} style={{ padding: '8px' }}>
          <option value="">-- Elegir Actividad Maestra --</option>
          {templates.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
          <button onClick={onCancel} style={{ padding: '6px 12px', cursor: 'pointer', border: '1px solid #ccc' }}>Cancelar</button>
          <button onClick={() => onSave({ activo_id: activoId, actividad_maestra_id: templateId })} disabled={!activoId || !templateId} style={{ padding: '6px 12px', background: '#8e44ad', color: 'white', border: 'none', cursor: 'pointer', opacity: (!activoId || !templateId) ? 0.5 : 1 }}>
            Vincular Asignación
          </button>
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ activos, radio, setRadio, onSearchLocation, forceReloadAssets, isMobile, isOpen, toggleSidebar }) => {
  const [openSection, setOpenSection] = useState('clientes');
  const [clientes, setClientes] = useState([]);
  const [templates, setTemplates] = useState([]);

  // UI States
  const [showClientForm, setShowClientForm] = useState(false);
  const [editClientData, setEditClientData] = useState(null);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);

  const fetchGlobalData = () => {
    fetch('/api/clientes').then(r => r.json()).then(setClientes);
    fetch('/api/actividades-maestras').then(r => r.json()).then(setTemplates);
  };

  useEffect(() => {
    fetchGlobalData();
  }, []);

  const toggleSection = (sec) => setOpenSection(openSection === sec ? null : sec);

  const handleSaveClient = (payload) => {
    const method = editClientData ? 'PUT' : 'POST';
    const url = editClientData ? `/api/clientes/${editClientData.id}` : '/api/clientes';
    fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(() => { setShowClientForm(false); setEditClientData(null); fetchGlobalData(); });
  };

  const handleDeleteClient = (id) => {
    if (window.confirm('¿Borrar cliente en cascada?')) fetch(`/api/clientes/${id}`, { method: 'DELETE' }).then(() => fetchGlobalData());
  };

  const handleSaveTemplate = (payload) => {
    fetch('/api/actividades-maestras', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(() => { setShowTemplateForm(false); fetchGlobalData(); });
  };

  const handleAssignTemplate = (payload) => {
    fetch('/api/asignar-actividad', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(() => { setShowAssignForm(false); forceReloadAssets(); });
  };

  const handleFilterAssets = (cId) => {
    setFilteredAssets(allAssets.filter(a => a.cliente_id === Number(cId)));
  };

  return (
    <div style={{
      width: isMobile ? '100vw' : '450px', 
      height: '100vh', 
      background: '#ffffff', 
      boxShadow: '2px 0 15px rgba(0,0,0,0.1)',
      zIndex: 2000, 
      display: 'flex', 
      flexDirection: 'column', 
      boxSizing: 'border-box', 
      overflowY: 'auto',
      position: isMobile ? 'fixed' : 'relative',
      left: isMobile ? (isOpen ? 0 : '-100vw') : 0,
      transition: 'left 0.3s ease',
      flexShrink: 0
    }}>
      <div style={{ padding: '20px', background: '#2c3e50', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Settings size={22} /> Dashboard
        </h2>
        {isMobile && (
          <button onClick={toggleSidebar} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
        )}
      </div>

      <div style={{ padding: '15px' }}>
        <AccordionItem title="Clientes" icon={<Users />} isOpen={openSection === 'clientes'} onToggle={() => toggleSection('clientes')}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <button onClick={() => { setShowClientForm(true); setEditClientData(null); }} style={{ flex: 1, padding: '8px', background: '#e2e8f0', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
              <PlusCircle size={16} /> Crear
            </button>
          </div>

          {showClientForm && <ClientForm initialData={editClientData} onSave={handleSaveClient} onCancel={() => setShowClientForm(false)} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {clientes.map(c => (
              <div key={c.id} style={{ padding: '10px', background: '#fff', border: '1px solid #eee', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '14px' }}>{c.nombre}</strong>
                  <small style={{ color: '#7f8c8d' }}>{c.industria}</small>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => { setEditClientData(c); setShowClientForm(true); }} style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#3498db' }}><Edit size={16} /></button>
                  <button onClick={() => handleDeleteClient(c.id)} style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#e74c3c' }}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </AccordionItem>

        <AccordionItem title="Actividades (Plantillas)" icon={<ClipboardList />} isOpen={openSection === 'actividades'} onToggle={() => toggleSection('actividades')}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <button onClick={() => setShowTemplateForm(true)} style={{ flex: 1, padding: '8px', background: '#e2e8f0', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
              <PlusCircle size={16} /> Plantilla
            </button>
            <button onClick={() => setShowAssignForm(true)} style={{ flex: 1, padding: '8px', background: '#e2e8f0', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
              <LinkIcon size={16} /> Asignar
            </button>
          </div>

          {showTemplateForm && <TemplateForm onSave={handleSaveTemplate} onCancel={() => setShowTemplateForm(false)} />}
          {showAssignForm && <AssignForm clientes={clientes} templates={templates} activos={activos} onSave={handleAssignTemplate} onCancel={() => setShowAssignForm(false)} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h5 style={{ margin: '5px 0', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>Plantillas Disponibles</h5>
            {templates.map(t => (
              <div key={t.id} style={{ fontSize: '0.85em', color: '#34495e', display: 'flex', alignItems: 'center' }}><div style={{ width: '8px', height: '8px', background: '#8e44ad', borderRadius: '50%', marginRight: '8px' }}></div> {t.nombre}</div>
            ))}
          </div>
        </AccordionItem>

        <AccordionItem title="Reporte de Tareas Activas" icon={<ClipboardCheck />} isOpen={openSection === 'reportes'} onToggle={() => toggleSection('reportes')}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85em', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #cbd5e1', color: '#2c3e50' }}>
                  <th style={{ padding: '8px 4px' }}>Activo</th>
                  <th style={{ padding: '8px 4px' }}>Plantilla</th>
                  <th style={{ padding: '8px 4px' }}>Progreso</th>
                </tr>
              </thead>
              <tbody>
                {activos.filter(a => a.actividad_asignada).length === 0 ? (
                  <tr><td colSpan="3" style={{ padding: '15px 4px', textAlign: 'center', color: '#7f8c8d' }}>No hay mantenimientos activos.</td></tr>
                ) : activos.filter(a => a.actividad_asignada).map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '8px 4px', fontWeight: 'bold' }}>{a.nombre}</td>
                    <td style={{ padding: '8px 4px', color: '#8e44ad' }}>{a.actividad_asignada}</td>
                    <td style={{ padding: '8px 4px' }}>
                      <span style={{ 
                        background: Number(a.tareas_completadas) === Number(a.tareas_total) ? '#27ae60' : '#f39c12', 
                        color: 'white', padding: '2px 6px', borderRadius: '10px', fontSize: '0.9em', whiteSpace: 'nowrap'
                      }}>
                        {a.tareas_completadas} / {a.tareas_total}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AccordionItem>

        <AccordionItem title="Config. de Mapa" icon={<Settings />} isOpen={openSection === 'config'} onToggle={() => toggleSection('config')}>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.9em' }}>Radio de Filtrado Proximidad: <strong>{radio} km</strong></p>
          <input type="range" min="1" max="50" value={radio} onChange={e => setRadio(Number(e.target.value))} style={{ width: '100%', marginBottom: '15px' }} />
          <button onClick={onSearchLocation} style={{ width: '100%', padding: '10px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            🔎 Filtrar en base a mi GPS
          </button>
        </AccordionItem>
      </div>
    </div>
  );
};

export default Sidebar;
