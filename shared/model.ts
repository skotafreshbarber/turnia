export type Group =
  "clients" | "barbers" | "services" | "appointments" | "blocks";
export type Row = Record<string, string>;
export type Data = Record<Group, Row[]> & { profile: Row };
export const states = [
  "Confirmada",
  "Por confirmar",
  "En espera",
  "Completada",
  "Cancelada",
];
export const groups: Group[] = [
  "clients",
  "barbers",
  "services",
  "appointments",
  "blocks",
];
export function initial(): Data {
  return {
    profile: {
      name: "Skota",
      photo: "",
      open: "12:00",
      close: "20:00",
      rest: "2",
    },
    clients: [],
    barbers: [{ id: "miguel", name: "Miguel" }],
    services: [
      { id: "cut", name: "Corte de cabello", price: "100", duration: "50" },
      { id: "beard", name: "Barba", price: "50", duration: "30" },
      { id: "both", name: "Corte + barba", price: "140", duration: "80" },
      { id: "brow", name: "Diseño de ceja", price: "30", duration: "15" },
    ],
    appointments: [],
    blocks: [],
  };
}
export function mins(s: string) {
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
}
const time = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
function check(ok: unknown, msg: string): asserts ok {
  if (!ok) throw Error(msg);
}
export function change(
  d: Data,
  group: Group | "profile",
  r: Row,
  remove = false,
) {
  check([...groups, "profile"].includes(group), "Sección inválida");
  check(
    r && Object.values(r).every((v) => typeof v === "string"),
    "Datos inválidos",
  );
  if (group === "profile") {
    check(
      r.name?.trim() &&
        time(r.open) &&
        time(r.close) &&
        r.open < r.close &&
        /^(-1|[0-6])$/.test(r.rest),
      "Revisa el nombre y los horarios",
    );
    check(
      !r.photo ||
        /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.photo),
      "Foto inválida",
    );
    d.profile = { ...r };
    return;
  }
  check(r.id, "Falta identificador");
  const old = d[group].find((x) => x.id === r.id);
  if (remove) {
    const key = {
      clients: "client",
      services: "service",
      barbers: "barber",
      blocks: "",
      appointments: "",
    }[group];
    check(
      !key || ![...d.appointments, ...d.blocks].some((x) => x[key] === r.id),
      "Este registro tiene citas o bloqueos asociados",
    );
    d[group] = d[group].filter((x) => x.id !== r.id);
    return;
  }
  if (["clients", "services", "barbers"].includes(group))
    check(r.name?.trim(), "Escribe un nombre");
  if (group === "services")
    check(
      r.price?.trim() &&
        Number.isFinite(+r.price) &&
        +r.price >= 0 &&
        Number.isInteger(+r.duration) &&
        +r.duration > 0,
      "Precio o duración inválidos",
    );
  if (group === "barbers")
    check(
      (!r.open && !r.close) ||
        (time(r.open) && time(r.close) && r.open < r.close),
      "Turno inválido",
    );
  if (group === "appointments" || group === "blocks") {
    const barber = d.barbers.find((x) => x.id === r.barber);
    check(barber, "Selecciona un barbero");
    check(
      /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
        Number.isFinite(Date.parse(r.date)) &&
        time(r.time),
      "Fecha u hora inválida",
    );
    if (group === "appointments") {
      const svc = d.services.find((x) => x.id === r.service);
      check(
        svc &&
          d.clients.some((x) => x.id === r.client) &&
          states.includes(r.status),
        "Selecciona cliente, servicio y estado",
      );
      const snap = old?.service === r.service ? old : svc;
      r.duration = snap.duration;
      r.price = snap.price;
      r.title = snap.title || svc.name;
    }
    check(
      Number.isInteger(+r.duration) && +r.duration > 0,
      "Duración inválida",
    );
    const start = mins(r.time),
      end = start + Number(r.duration);
    if (group === "blocks" || r.status !== "Cancelada") {
      const moved =
        !old ||
        ["date", "time", "barber", "duration"].some((k) => old[k] !== r[k]) ||
        old.status === "Cancelada";
      if (moved)
        check(
          new Date(r.date + "T12:00").getDay() !== +d.profile.rest &&
            start >=
              Math.max(
                mins(d.profile.open),
                mins(barber.open || d.profile.open),
              ) &&
            end <=
              Math.min(
                mins(d.profile.close),
                mins(barber.close || d.profile.close),
              ),
          "Fuera del horario de atención",
        );
      check(
        ![...d.appointments, ...d.blocks].some(
          (x) =>
            x !== old &&
            x.date === r.date &&
            x.barber === r.barber &&
            x.status !== "Cancelada" &&
            start < mins(x.time) + Number(x.duration) &&
            mins(x.time) < end,
        ),
        "Ese horario ya tiene una cita o bloqueo",
      );
    }
  }
  d[group] = [...d[group].filter((x) => x.id !== r.id), r];
}
