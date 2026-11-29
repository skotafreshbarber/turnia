import test from "node:test";
import assert from "node:assert/strict";
import { initial, change } from "../shared/model.ts";
test("Agenda: límites, bloqueos, concurrencia lógica e historial", () => {
  const d = initial();
  change(d, "clients", { id: "c", name: "Prueba" });
  const a = {
    id: "a",
    client: "c",
    barber: "miguel",
    service: "cut",
    date: "2026-11-30",
    time: "12:00",
    status: "Confirmada",
  };
  change(d, "appointments", { ...a });
  assert.throws(
    () => change(d, "appointments", { ...a, id: "b", time: "12:30" }),
    /horario/,
  );
  assert.throws(
    () =>
      change(d, "blocks", {
        id: "block",
        barber: "miguel",
        date: a.date,
        time: "12:40",
        duration: "20",
      }),
    /horario/,
  );
  assert.throws(
    () => change(d, "appointments", { ...a, id: "b", time: "19:30" }),
    /atención/,
  );
  assert.throws(
    () => change(d, "appointments", { ...a, id: "b", date: "2026-12-01" }),
    /atención/,
  );
  change(d, "services", { ...d.services[0], price: "130" });
  change(d, "appointments", { ...a, status: "Completada" });
  assert.equal(d.appointments[0].price, "100");
  assert.throws(() => change(d, "clients", { id: "c" }, true), /asociados/);
  change(d, "appointments", { ...a, status: "Cancelada" });
  change(d, "blocks", {
    id: "block",
    barber: "miguel",
    date: a.date,
    time: "12:00",
    duration: "60",
  });
  assert.throws(() => change(d, "appointments", { ...a }), /bloqueo/);
  change(d, "blocks", { id: "block" }, true);
  change(d, "appointments", { ...a });
});
