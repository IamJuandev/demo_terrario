import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Save, MapPin, ArrowLeft, Building2 } from 'lucide-react';
import { getZones, createZone, updateZone, deleteZone } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function ZonesView({ onLogout }) {
  const navigate = useNavigate();
  const [zones, setZones] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [formName, setFormName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchZones = async () => {
    try {
      const res = await getZones();
      setZones(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchZones(); }, []);

  const handleCreate = () => {
    setEditingZone(null);
    setFormName('');
    setError('');
    setIsEditing(true);
  };

  const handleEdit = (zone) => {
    setEditingZone(zone);
    setFormName(zone.name);
    setError('');
    setIsEditing(true);
  };

  const handleDelete = async (zone) => {
    if (!window.confirm(`¿Estás seguro de eliminar la sede "${zone.name}"?`)) return;
    try {
      await deleteZone(zone.id);
      fetchZones();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingZone) {
        await updateZone(editingZone.id, formName);
      } else {
        await createZone(formName);
      }
      setIsEditing(false);
      fetchZones();
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 gap-4">
        <div className="flex items-center">
          <button onClick={() => navigate('/manager')} className="mr-4 text-gray-500 hover:text-gray-700">
            &larr; Volver
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gestión de Sedes</h1>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button onClick={handleCreate} className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md">
            <Plus size={20} className="mr-2" /> Nueva Sede
          </button>
          {onLogout && (
            <button onClick={onLogout} className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              <span className="hidden sm:inline">Salir</span>
            </button>
          )}
        </div>
      </div>

      {/* Create/Edit Form Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {editingZone ? 'Editar Sede' : 'Nueva Sede'}
              </h2>
              <button onClick={() => setIsEditing(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre de la Sede</label>
                <div className="relative">
                  <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ej: Barrio Norte"
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm font-medium px-4 py-3 rounded-xl border border-red-100">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-3 rounded-xl font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                  Cancelar
                </button>
                <button type="submit" className="flex-1 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg transition-all flex items-center justify-center gap-2">
                  <Save size={16} />
                  {editingZone ? 'Guardar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Zones Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {zones.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <MapPin size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No hay sedes registradas</p>
            <p className="text-sm">Crea tu primera sede para comenzar</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <table className="w-full hidden md:table">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Sede</th>
                  <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Slug (URL)</th>
                  <th className="text-right py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {zones.map(zone => (
                  <tr key={zone.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                          <MapPin size={18} className="text-indigo-600" />
                        </div>
                        <span className="font-semibold text-gray-800">{zone.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <a 
                        href={`${window.location.origin}/${zone.slug}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg hover:bg-indigo-100 transition-colors"
                      >
                        {window.location.origin}/{zone.slug}
                      </a>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(zone)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(zone)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-50">
              {zones.map(zone => (
                <div key={zone.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                      <MapPin size={18} className="text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{zone.name}</p>
                      <a 
                        href={`${window.location.origin}/${zone.slug}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-500 hover:underline"
                      >
                        {window.location.origin}/{zone.slug}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleEdit(zone)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDelete(zone)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
