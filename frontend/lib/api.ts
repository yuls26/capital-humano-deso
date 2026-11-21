import axios from 'axios';

// Creamos la conexión base apuntando al puerto de tu Spring Boot
export const api = axios.create({
  baseURL: 'http://localhost:8081/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Este interceptor atrapa los errores de tu GlobalExceptionHandler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensaje = error.response?.data?.mensaje || 'Error inesperado al conectar con el servidor';
    return Promise.reject(new Error(mensaje));
  }
);