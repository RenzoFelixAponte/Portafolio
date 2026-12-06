export const LOOP = [
  { on: 'inv', pkt: 'fwd', aud: '', txt: 'El Investigador junta evidencia y propone una respuesta…' },
  { on: 'aud', pkt: '', aud: 'no', hit: true, txt: 'El Auditor la verifica. Falla una prueba: rechazada.' },
  { on: 'inv', pkt: 'back', aud: 'no', txt: 'El motivo del rechazo vuelve al Investigador.' },
  { on: 'inv', pkt: 'fwd', aud: '', txt: 'Ronda 2: corrige el enfoque y lo vuelve a ejecutar.' },
  { on: 'aud', pkt: '', aud: 'ok', hit: true, txt: 'Todas las pruebas pasan. Aprobada.' },
  { on: 'red', pkt: 'out', aud: 'ok', txt: 'El Redactor entrega solo lo que sobrevivió a la revisión.' },
]
