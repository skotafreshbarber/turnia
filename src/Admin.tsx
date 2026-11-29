import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { states, mins } from "../shared/model";
import type { Data, Group, Row } from "../shared/model";
import "./admin.css";

const tabs = [
  "Inicio",
  "Citas",
  "Calendario",
  "Barberos",
  "Servicios",
  "Clientes",
  "Configuración",
];
const catalog: Record<string, Group> = {
  Barberos: "barbers",
  Servicios: "services",
  Clientes: "clients",
};
const titles = {
  barbers: "Barbero",
  services: "Servicio",
  clients: "Cliente",
  appointments: "Cita",
  blocks: "Bloqueo",
  profile: "Perfil y horarios",
};
const today = () => {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
const money = (n: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(n);
type Editor = { group: Group | "profile"; row: Row };
export default function Admin() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [db, setDb] = useState<{ version: number; data: Data }>(),
    [error, err] = useState(""),
    [tab, go] = useState("Inicio"),
    [day, date] = useState(today),
    [filter, search] = useState(""),
    [editor, edit] = useState<Editor | null>(null),
    [menu, profileMenu] = useState(false),
    [busy, lock] = useState(false);
  useEffect(() => {
    fetch("/api/admin")
      .then(async (r) => {
        if (!r.ok) throw Error("Abre el panel desde localhost");
        setDb(await r.json());
      })
      .catch((e) => err(e.message));
  }, []);
  if (!db)
    return <main className="shell">{error || "Abriendo la agenda…"}</main>;
  const d = db.data,
    p = d.profile,
    clock = now.getHours() * 60 + now.getMinutes();
  const nav = (t: string) => {
    go(t);
    if (t === "Inicio") date(today());
    search("");
    profileMenu(false);
  };
  const name = (g: Group, id: string) =>
    d[g].find((x) => x.id === id)?.name || "—";
  const sorted = d.appointments
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const daily = sorted.filter(
      (x) => x.date === day && x.status !== "Cancelada",
    ),
    upcoming = sorted.filter(
      (x) =>
        (x.date > today() || (x.date === today() && mins(x.time) >= clock)) &&
        !["Cancelada", "Completada"].includes(x.status),
    );
  const newEditor = (group: Editor["group"], row?: Row) => {
    err("");
    profileMenu(false);
    edit({
      group,
      row: {
        ...(row || {
          id: crypto.randomUUID(),
          date: day,
          time: p.open,
          duration: "30",
          price: "0",
          status: states[0],
          barber: d.barbers[0]?.id || "",
          service: d.services[0]?.id || "",
          client: d.clients[0]?.id || "",
        }),
      },
    });
  };
  const submit = async (remove = false) => {
    if (!editor || busy) return;
    lock(true);
    err("");
    try {
      const res = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...editor, version: db.version, remove }),
        }),
        out = await res.json();
      if (!res.ok) throw Error(out.error || "No se pudo guardar");
      setDb(out);
      edit(null);
    } catch (e) {
      err(String(e instanceof Error ? e.message : e));
    } finally {
      lock(false);
    }
  };
  const shortcuts = [
    ["Nueva cita", () => newEditor("appointments")],
    ["Bloquear horario", () => newEditor("blocks")],
    ["Registrar cliente", () => newEditor("clients")],
    ["Ver agenda", () => nav("Calendario")],
  ] as const;
  const rows = (items: Row[]) =>
    items.length ? (
      items.map((x) => (
        <button
          className="visit"
          key={x.id}
          onClick={() => newEditor("appointments", x)}
        >
          <b>{x.time}</b>
          <span>
            {name("clients", x.client)}
            <small>{x.title}</small>
          </span>
          <small className="who">{name("barbers", x.barber)}</small>
          <em data-state={x.status}>{x.status}</em>
        </button>
      ))
    ) : (
      <p className="empty">Sin citas en esta vista.</p>
    );
  const control = (
    key: string,
    label: string,
    kind = "text",
    options?: { id: string; name: string }[],
    required = true,
  ) => {
    if (!editor) return null;
    const update = (v: string) =>
      edit({ ...editor, row: { ...editor.row, [key]: v } });
    return (
      <label key={key}>
        {label}
        {options ? (
          <select
            required={required}
            value={editor.row[key] || ""}
            onChange={(e) => update(e.target.value)}
          >
            <option value="">Seleccionar</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={kind}
            required={required}
            value={editor.row[key] || ""}
            onChange={(e) => update(e.target.value)}
            step={kind === "number" ? "any" : undefined}
          />
        )}
      </label>
    );
  };
  const opts = (g: Group) => d[g].map((x) => ({ id: x.id, name: x.name }));
  const logo = (
    <div className="logo">
      TURNIA<small>BY SKOTA</small>
    </div>
  );
  return (
    <main className="canvas">
      <div className="watermark">{logo}</div>
      <div className="shell">
        <header>
          {logo}
          <span className="greeting">
            Buen día, <b>{p.name}</b>
          </span>
          <span className="income">
            Ingresos hoy ·{" "}
            <b>
              {money(
                sorted
                  .filter(
                    (x) => x.date === today() && x.status === "Completada",
                  )
                  .reduce((s, x) => s + Number(x.price), 0),
              )}{" "}
              MXN
            </b>
          </span>
          <div className="profile">
            <button aria-expanded={menu} onClick={() => profileMenu(!menu)}>
              {p.photo ? <img src={p.photo} alt="" /> : <i>{p.name[0]}</i>}
              {p.name} ﹀
            </button>
            {menu && (
              <button
                className="dropdown"
                onClick={() => newEditor("profile", p)}
              >
                Editar perfil
              </button>
            )}
          </div>
        </header>
        <div className="navrow">
          <nav>
            {tabs.map((t) => (
              <button
                className={tab === t ? "active" : ""}
                key={t}
                onClick={() => nav(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          <button className="primary" onClick={shortcuts[0][1]}>
            ＋ Nueva cita
          </button>
        </div>
        {tab === "Inicio" ? (
          <>
            <div className="dashboard">
              <section>
                <div className="metrics">
                  {[
                    ["Citas de hoy", daily.length, "Citas"],
                    [
                      "Por confirmar",
                      daily.filter((x) => x.status === "Por confirmar").length,
                      "Citas",
                    ],
                    [
                      "Barberos en turno",
                      d.barbers.filter(
                        (x) =>
                          now.getDay() !== +p.rest &&
                          clock >=
                            Math.max(mins(p.open), mins(x.open || p.open)) &&
                          clock <
                            Math.min(mins(p.close), mins(x.close || p.close)) &&
                          !d.blocks.some(
                            (b) =>
                              b.barber === x.id &&
                              b.date === today() &&
                              clock >= mins(b.time) &&
                              clock < mins(b.time) + Number(b.duration),
                          ),
                      ).length,
                      "Barberos",
                    ],
                  ].map(([title, n, t]) => (
                    <button
                      key={title}
                      onClick={() => {
                        nav(String(t));
                        if (title === "Por confirmar") search("Por confirmar");
                      }}
                    >
                      {title}
                      <strong>{n}</strong>
                    </button>
                  ))}
                </div>
                <article>
                  <h2>Agenda de hoy</h2>
                  {rows(daily)}
                </article>
              </section>
              <aside>
                <article>
                  <h2>
                    Próximas citas{" "}
                    <button onClick={() => nav("Calendario")}>Ver todas</button>
                  </h2>
                  {upcoming.slice(0, 2).map((x) => (
                    <div key={x.id}>
                      <small>{x.date}</small>
                      {rows([x])}
                    </div>
                  ))}
                  {!upcoming.length && (
                    <p className="empty">Sin citas próximas.</p>
                  )}
                </article>
                <article>
                  <h2>
                    Servicios populares{" "}
                    <button onClick={() => nav("Servicios")}>
                      Ver servicios
                    </button>
                  </h2>
                  {d.services
                    .map((s) => ({
                      id: s.id,
                      name: s.name,
                      count: daily.filter((x) => x.service === s.id).length,
                    }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 2)
                    .map((s) => (
                      <div className="line" key={s.id as string}>
                        {String(s.name)}
                        <small>{s.count} citas hoy</small>
                      </div>
                    ))}
                </article>
                <div className="pair">
                  <button onClick={() => nav("Clientes")}>Clientes</button>
                  <button onClick={() => nav("Horarios")}>Horarios</button>
                </div>
              </aside>
            </div>
            <article className="quick">
              <h2>Accesos rápidos</h2>
              {shortcuts.map(([s, f], i) => (
                <button
                  className={i === 0 ? "primary" : ""}
                  key={s}
                  onClick={f}
                >
                  {s}
                </button>
              ))}
            </article>
          </>
        ) : (
          <article>
            <h2>{tab}</h2>
            {catalog[tab] && (
              <>
                <button
                  className="primary"
                  onClick={() => newEditor(catalog[tab])}
                >
                  Agregar {titles[catalog[tab]].toLowerCase()}
                </button>
                <input
                  placeholder="Buscar por nombre"
                  aria-label="Buscar por nombre"
                  value={filter}
                  onChange={(e) => search(e.target.value)}
                />
                {d[catalog[tab]]
                  .filter((x) =>
                    x.name.toLowerCase().includes(filter.toLowerCase()),
                  )
                  .map((x) => (
                    <button
                      className="line"
                      key={x.id}
                      onClick={() => newEditor(catalog[tab], x)}
                    >
                      {x.name}
                      <small>
                        {tab === "Servicios"
                          ? money(+x.price) + " · " + x.duration + " min"
                          : x.phone || "Editar"}
                      </small>
                    </button>
                  ))}
              </>
            )}
            {["Citas", "Calendario"].includes(tab) && (
              <>
                <div className="tools">
                  {tab === "Calendario" && <div className="week">{Array.from({length:7},(_,i)=>{
                    const dt=new Date(day+"T12:00:00");
                    dt.setDate(dt.getDate()-(dt.getDay()+6)%7+i);
                    const key=[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,"0"),String(dt.getDate()).padStart(2,"0")].join("-");
                    const count=sorted.filter(x=>x.date===key && x.status!=="Cancelada").length;
                    return <button key={key} className={day===key?"active":""} onClick={()=>date(key)}>{dt.toLocaleDateString("es-MX",{weekday:"short",day:"numeric"})}<small>{count} citas</small></button>
                  })}</div>}
                  <label>
                    Fecha
                    <input
                      type="date"
                      value={day}
                      onChange={(e) => date(e.target.value || today())}
                    />
                  </label>
                  <label>
                    Estado
                    <select
                      value={filter}
                      onChange={(e) => search(e.target.value)}
                    >
                      <option value="">Todos</option>
                      {states.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <button onClick={() => newEditor("appointments")}>
                    Nueva cita
                  </button>
                  <button onClick={() => newEditor("blocks")}>
                    Bloquear horario
                  </button>
                </div>
                {rows(
                  sorted.filter(
                    (x) => x.date === day && (!filter || x.status === filter),
                  ),
                )}
                {d.blocks
                  .filter((x) => x.date === day)
                  .map((x) => (
                    <button
                      className="line"
                      key={x.id}
                      onClick={() => newEditor("blocks", x)}
                    >
                      {x.time} · Bloqueado · {name("barbers", x.barber)} ·{" "}
                      {x.duration} min
                    </button>
                  ))}
              </>
            )}
            {["Configuración", "Horarios"].includes(tab) && (
              <>
                <p>
                  {p.name} · Horario general {p.open}–{p.close}
                </p>
                <button onClick={() => newEditor("profile", p)}>
                  Editar perfil y horarios
                </button>
                <button onClick={() => nav("Barberos")}>
                  Turnos individuales
                </button>
                <button onClick={() => nav("Calendario")}>
                  Consultar bloqueos
                </button>
              </>
            )}
            {tab === "Más" &&
              tabs.slice(2).map((t) => (
                <button key={t} className="line" onClick={() => nav(t)}>
                  {t}
                </button>
              ))}
          </article>
        )}
        <footer>
          {["Inicio", "Citas", "Más", "Ajustes"].map((t) => (
            <button
              key={t}
              className={t === tab ? "active" : ""}
              onClick={() => {
                if (t === "Inicio") date(today());
                nav(t === "Ajustes" ? "Configuración" : t);
              }}
            >
              {t}
            </button>
          ))}
        </footer>
      </div>
      {editor && (
        <div className="overlay">
          <form
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={titles[editor.group]}
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void submit();
            }}
          >
            <h2>{titles[editor.group]}</h2>
            {["clients", "services", "barbers", "profile"].includes(
              editor.group,
            ) && control("name", "Nombre")}
            {editor.group === "clients" &&
              control("phone", "Teléfono", "tel", undefined, false)}
            {editor.group === "services" && (
              <>
                {control("price", "Precio en MXN", "number")}
                {control("duration", "Duración en minutos", "number")}
              </>
            )}
            {["profile", "barbers"].includes(editor.group) && (
              <>
                {control(
                  "open",
                  "Apertura",
                  "time",
                  undefined,
                  editor.group === "profile",
                )}
                {control(
                  "close",
                  "Cierre",
                  "time",
                  undefined,
                  editor.group === "profile",
                )}
              </>
            )}
            {editor.group === "profile" && (
              <>
                {control(
                  "rest",
                  "Día de descanso",
                  "text",
                  [
                    "Sin descanso",
                    "Domingo",
                    "Lunes",
                    "Martes",
                    "Miércoles",
                    "Jueves",
                    "Viernes",
                    "Sábado",
                  ].map((name, i) => ({ name, id: String(i - 1) })),
                )}
                <label>
                  Foto de perfil
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.size > 1000000) {
                        err("Selecciona una foto menor de 1 MB");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () =>
                        edit((prev) =>
                          prev
                            ? {
                                ...prev,
                                row: {
                                  ...prev.row,
                                  photo: String(reader.result),
                                },
                              }
                            : prev,
                        );
                      reader.readAsDataURL(f);
                    }}
                  />
                </label>
              </>
            )}
            {editor.group === "appointments" && (
              <>
                {control("client", "Cliente", "text", opts("clients"))}
                {!d.clients.length && (
                  <button type="button" onClick={() => newEditor("clients")}>
                    Registrar primer cliente
                  </button>
                )}
                {control("service", "Servicio", "text", opts("services"))}
                {control(
                  "status",
                  "Estado",
                  "text",
                  states.map((name) => ({ id: name, name })),
                )}
              </>
            )}
            {["appointments", "blocks"].includes(editor.group) && (
              <>
                {control("barber", "Barbero", "text", opts("barbers"))}
                {control("date", "Fecha", "date")}
                {control("time", "Hora", "time")}
              </>
            )}
            {editor.group === "blocks" &&
              control("duration", "Minutos bloqueados", "number")}
            {error && <p role="alert">{error}</p>}
            <div className="tools">
              <button disabled={busy} className="primary">
                Guardar
              </button>
              <button type="button" onClick={() => edit(null)}>
                Cerrar
              </button>
              {editor.group !== "profile" &&
                editor.group !== "appointments" &&
                d[editor.group].some((x) => x.id === editor.row.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("¿Eliminar este registro?"))
                        void submit(true);
                    }}
                  >
                    Eliminar
                  </button>
                )}
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
