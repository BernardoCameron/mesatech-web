"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function Prioridades() {
  const [prioridades, setPrioridades] = useState([]);
  const [nombres, setNombres] = useState({});
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [guardando, setGuardando] = useState(null);

  function cargar() {
    api("/prioridades")
      .then(setPrioridades)
      .catch(() => setError("No se pudieron cargar las prioridades."));
  }

  useEffect(() => {
    cargar();
  }, []);

  async function renombrar(p) {
    const nombre = (nombres[p.id] ?? p.nombre).trim();
    setError(null);
    setAviso(null);
    setGuardando(p.id);
    try {
      await api(`/prioridades/${p.id}`, { metodo: "PUT", cuerpo: { nombre } });
      setAviso(`Prioridad renombrada a "${nombre}". Se publicó el evento en Kafka.`);
      setNombres({ ...nombres, [p.id]: undefined });
    } catch (err) {
      if (err.status === 403) setError("No tienes permiso para renombrar prioridades.");
      else if (err.status === 400) setError("El nombre no es válido.");
      else setError("No se pudo renombrar la prioridad. Intenta nuevamente.");
    } finally {
      setGuardando(null);
      cargar();
    }
  }

  return (
    <div>
      <h1 className="text-[22px] font-medium tracking-tight">Prioridades</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Al renombrar una prioridad se publica un evento en Kafka y Catalogo lo revisa.
      </p>

      <div className="max-w-[560px] rounded-xl bg-card">
        {error && (
          <div className="m-4 rounded-lg bg-[#fee2e2] px-4 py-3 text-sm text-[#b91c1c]">{error}</div>
        )}
        {aviso && (
          <div className="m-4 rounded-lg bg-[#dcfce7] px-4 py-3 text-sm text-[#166534]">{aviso}</div>
        )}

        {prioridades.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">Aún no hay prioridades.</p>
        ) : (
          <ul>
            {prioridades.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-6 py-3 text-sm">
                <Input
                  value={nombres[p.id] ?? p.nombre}
                  onChange={(e) => setNombres({ ...nombres, [p.id]: e.target.value })}
                  maxLength={60}
                  aria-label={`Nombre de la prioridad ${p.nombre}`}
                  className="h-9 bg-card"
                />
                <Button
                  variant="mint"
                  size="sm"
                  disabled={guardando === p.id || (nombres[p.id] ?? p.nombre).trim() === p.nombre}
                  onClick={() => renombrar(p)}
                >
                  {guardando === p.id ? "Guardando..." : "Renombrar"}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
