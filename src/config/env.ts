const apiUrl = typeof import.meta.env.VITE_API_URL === 'string' ? import.meta.env.VITE_API_URL.replace(/\/+$/, '') : '';

export const env = { apiUrl: apiUrl || 'http://localhost:3000/v1' };
