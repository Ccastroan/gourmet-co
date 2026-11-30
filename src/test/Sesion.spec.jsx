/* global describe, it, expect, jasmine, spyOn, beforeEach, afterEach */
import { render, cleanup } from "@testing-library/react";
import useRenovarSesion, { leerVencimiento } from "../hooks/useRenovarSesion";

// Crea un token de mentira que vence en los minutos indicados.
function tokenQueVenceEn(minutos) {
  const exp = Math.floor(Date.now() / 1000) + minutos * 60;
  return "x." + btoa(JSON.stringify({ exp })).replace(/=+$/, "") + ".firma";
}

function Prueba({ sesion, onCambiar }) {
  useRenovarSesion(sesion, onCambiar);
  return null;
}

// Deja que terminen las promesas pendientes.
async function esperarPromesas() {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

describe("Renovación de la sesión", () => {
  let cambiar;
  let peticion;

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 0, 1, 12, 0, 0));
    cambiar = jasmine.createSpy("cambiarSesion");
    peticion = spyOn(window, "fetch");
  });

  afterEach(() => {
    cleanup();
    jasmine.clock().uninstall();
  });

  function responder(cuerpo, status = 200) {
    peticion.and.resolveTo({ ok: status < 400, status, json: async () => cuerpo });
  }

  it("cierra la sesión si el token ya venció", () => {
    render(<Prueba sesion={{ token: tokenQueVenceEn(-1) }} onCambiar={cambiar} />);

    jasmine.clock().tick(1);

    expect(cambiar).toHaveBeenCalledWith(null);
    expect(peticion).not.toHaveBeenCalled();
  });

  it("pide un token nuevo 5 minutos antes de vencer", async () => {
    const sesion = { token: tokenQueVenceEn(120) };
    const nueva = { token: tokenQueVenceEn(235) };
    responder(nueva);
    render(<Prueba sesion={sesion} onCambiar={cambiar} />);

    jasmine.clock().tick(114 * 60 * 1000);
    expect(peticion).not.toHaveBeenCalled();

    jasmine.clock().tick(60 * 1000 + 1);
    await esperarPromesas();

    expect(peticion.calls.mostRecent().args[0]).toBe("/api/v1/auth/renovar");
    expect(peticion.calls.mostRecent().args[1].headers.Authorization).toBe("Bearer " + sesion.token);
    expect(cambiar).toHaveBeenCalledWith(nueva);
  });

  it("no repite la renovación cuando ya no alarga la sesión", async () => {
    const sesion = { token: tokenQueVenceEn(3) };
    responder({ token: sesion.token });
    render(<Prueba sesion={sesion} onCambiar={cambiar} />);

    jasmine.clock().tick(1);
    await esperarPromesas();

    expect(peticion).toHaveBeenCalledTimes(1);
    expect(cambiar).not.toHaveBeenCalled();

    jasmine.clock().tick(3 * 60 * 1000);
    expect(cambiar).toHaveBeenCalledWith(null);
  });

  it("cierra la sesión si el backend rechaza la renovación", async () => {
    responder({}, 401);
    render(<Prueba sesion={{ token: tokenQueVenceEn(3) }} onCambiar={cambiar} />);

    jasmine.clock().tick(1);
    await esperarPromesas();

    expect(cambiar).toHaveBeenCalledWith(null);
  });

  it("trata como vencido un token que no se puede leer", () => {
    expect(leerVencimiento("no-es-un-token")).toBe(0);
  });
});
