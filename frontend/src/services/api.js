// La URL base viene del entorno. En produccion es el dominio, en desarrollo es vacío (o localhost)
const BASE_URL = import.meta.env.VITE_API_URL || ''; 
const API_URL = `${BASE_URL}/api`;

export const getBusinesses = async () => {
  const response = await fetch(`${API_URL}/businesses?t=${Date.now()}`);
  if (!response.ok) throw new Error('Failed to fetch businesses');
  return response.json();
};

export const getBusiness = async (id) => {
  const response = await fetch(`${API_URL}/businesses/${id}`);
  if (!response.ok) throw new Error('Failed to fetch business');
  return response.json();
};

export const createBusiness = async (data) => {
  const isFormData = data instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
  const body = isFormData ? data : JSON.stringify(data);

  const response = await fetch(`${API_URL}/businesses`, {
    method: 'POST',
    headers,
    body,
  });
  if (!response.ok) throw new Error('Failed to create business');
  return response.json();
};

export const updateBusiness = async (id, data) => {
  const isFormData = data instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
  const body = isFormData ? data : JSON.stringify(data);

  const response = await fetch(`${API_URL}/businesses/${id}`, {
    method: 'PUT',
    headers,
    body,
  });
  if (!response.ok) throw new Error('Failed to update business');
  return response.json();
};

export const deleteBusiness = async (id) => {
  const response = await fetch(`${API_URL}/businesses/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete business');
  return response.json();
};

// ==================== ZONES API ====================

export const getZones = async () => {
  const response = await fetch(`${API_URL}/zones?t=${Date.now()}`);
  if (!response.ok) throw new Error('Failed to fetch zones');
  return response.json();
};

export const createZone = async (name) => {
  const response = await fetch(`${API_URL}/zones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to create zone');
  return data;
};

export const updateZone = async (id, name) => {
  const response = await fetch(`${API_URL}/zones/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to update zone');
  return data;
};

export const deleteZone = async (id) => {
  const response = await fetch(`${API_URL}/zones/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to delete zone');
  return data;
};
