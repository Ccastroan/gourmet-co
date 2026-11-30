import { useEffect } from 'react';
// Se escribe con ".js" porque las pruebas con Karma lo exigen entre archivos .js.
import { api } from '../api.js';

// El token se renueva 5 minutos antes de vencer.
const MARGEN_MS = 5 * 60 * 1000;

// Lee la fecha de vencimiento del token. No valida la firma: eso lo hace el backend.
export function leerVencimiento(token) {
  try {
    const datos = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(datos)).exp * 1000 || 0;
  } catch {
    return 0;
  }
}

// Mantiene la sesión: la renueva antes de que venza y la cierra cuando vence.
export default function useRenovarSesion(sesion, cambiarSesion) {
  useEffect(() => {
    if (!sesion) return undefined;

    let activo = true;
    const vence = leerVencimiento(sesion.token);
    const restante = Math.max(vence - Date.now(), 0);

    // Cierra la sesión cuando el token vence.
    const cierre = setTimeout(() => cambiarSesion(null), restante);

    // Pide un token nuevo antes de que venza.
    const renovacion = restante > 0 && setTimeout(async () => {
      try {
        const nueva = await api('/auth/renovar', { method: 'POST', token: sesion.token });
        // Solo se guarda si de verdad alarga la sesión (hay un máximo de 8 horas).
        if (activo && leerVencimiento(nueva.token) > vence) cambiarSesion(nueva);
      } catch (error) {
        if (activo && error.status === 401) cambiarSesion(null);
      }
    }, Math.max(restante - MARGEN_MS, 0));

    return () => {
      activo = false;
      clearTimeout(cierre);
      clearTimeout(renovacion);
    };
  }, [sesion, cambiarSesion]);
}
