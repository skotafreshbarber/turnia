import { useState } from 'react'
import './App.css'

const barbers = ['Miguel', 'Barbero 2', 'Barbero 3']

const services = [
  { name: 'Corte de cabello', price: 100, duration: 50 },
  { name: 'Barba', price: 50, duration: 30 },
  { name: 'Corte + barba', price: 140, duration: 80 },
  { name: 'Diseño de ceja', price: 30, duration: 15 },
]

const times = ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']

function getToday() {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().split('T')[0]
}

function App() {
  const [barber, setBarber] = useState(barbers[0])
  const [service, setService] = useState(services[0])
  const [date, setDate] = useState(getToday())
  const [time, setTime] = useState('')
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  function handleBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setConfirmed(true)
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div>
            <h1>TURNIA</h1>
            <span>BY SKOTA</span>
          </div>
        </div>
        <span className="topbar-note">Cada cita en su lugar.</span>
      </header>

      <section className="hero">
        <span className="eyebrow">AGENDA INTELIGENTE</span>
        <h2>Tu próximo corte,<br />a un clic de distancia.</h2>
        <p>Elige tu servicio, encuentra tu horario y reserva tu cita.</p>
      </section>

      <section className="booking">
        <div className="booking-heading">
          <div>
            <span className="eyebrow">RESERVACIONES</span>
            <h2>Agenda tu cita</h2>
          </div>
          <span className="step-label">PASO 01 — 04</span>
        </div>

        {confirmed ? (
          <div className="confirmation">
            <div className="success-icon">✓</div>
            <span className="eyebrow">SOLICITUD REGISTRADA</span>
            <h2>¡Gracias, {customer}!</h2>
            <p>Esta es una confirmación de demostración de TURNIA.</p>
            <div className="summary">
              <p><strong>Barbero:</strong> {barber}</p>
              <p><strong>Servicio:</strong> {service.name}</p>
              <p><strong>Fecha:</strong> {date}</p>
              <p><strong>Hora:</strong> {time}</p>
              <p><strong>Total:</strong> ${service.price} MXN</p>
            </div>
            <button className="secondary-button" onClick={() => setConfirmed(false)}>
              Hacer otra reserva
            </button>
          </div>
        ) : (
          <form onSubmit={handleBooking}>
            <div className="form-section">
              <label>01. Elige a tu barbero</label>
              <div className="barber-options">
                {barbers.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`barber-option ${barber === item ? 'selected' : ''}`}
                    onClick={() => setBarber(item)}
                  >
                    <span className="avatar">{item.charAt(0)}</span>
                    <span>{item}</span>
                    {barber === item && <span className="check">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <label htmlFor="service">02. Selecciona tu servicio</label>
              <div className="service-list">
                {services.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    className={`service-option ${service.name === item.name ? 'selected' : ''}`}
                    onClick={() => setService(item)}
                  >
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.duration} minutos</small>
                    </span>
                    <b>${item.price}</b>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <label htmlFor="date">03. Elige fecha y horario</label>
              <input
                id="date"
                type="date"
                min={getToday()}
                value={date}
                onChange={(event) => {
                  setDate(event.target.value)
                  setTime('')
                }}
                required
              />
              <div className="time-grid">
                {times.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`time-option ${time === item ? 'selected' : ''}`}
                    onClick={() => setTime(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <small className="demo-note">Horarios de ejemplo para visualizar la agenda.</small>
            </div>

            <div className="form-section">
              <label>04. Tus datos</label>
              <input
                type="text"
                placeholder="Tu nombre"
                value={customer}
                onChange={(event) => setCustomer(event.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Tu número de WhatsApp"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
              />
            </div>

            <div className="booking-total">
              <span>Total de tu servicio</span>
              <strong>${service.price} MXN</strong>
            </div>

            <button className="primary-button" type="submit" disabled={!time}>
              Confirmar cita
            </button>
            <p className="terms">Tu experiencia de reservación comienza aquí.</p>
          </form>
        )}
      </section>

      <footer>
        <strong>TURNIA <span>BY SKOTA</span></strong>
        <p>Cada cita en su lugar.</p>
      </footer>
    </main>
  )
}

export default App 