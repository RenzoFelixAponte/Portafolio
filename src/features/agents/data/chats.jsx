const CODE_OK = `def remove_Occ(s, ch):
    first_index = s.find(ch)
    last_index = s.rfind(ch)
    if first_index == -1 or last_index == -1:
        return s
    if first_index == last_index:
        return s[:first_index] + s[first_index+1:]
    return s[:first_index] + s[first_index+1:last_index] + s[last_index+1:]`


export const CHATS = {
  code: { tab: 'Código con rechazo', q: 'Escribe una función que quite la primera y la última aparición de un carácter. Debe pasar: remove_Occ("hello","l") == "heo", remove_Occ("abcda","a") == "bcd", remove_Occ("PHP","P") == "H".', tag: 'problema MBPP #11', steps: [
    { w: 'inv', h: <div className="think"><span className="k a">Action</span>python[…] — escribe una primera versión (usaba replace) y la entrega.</div>, d: 1400 },
    { w: 'aud', mood: 'no', h: <div className="verdict no"><b>RECHAZADO</b><span>No opina: ejecuta el código con las pruebas.<br /><code>assert remove_Occ("abcda","a") == "bcd" → AssertionError</code></span></div>, d: 1800 },
    { w: 'sys', h: <div className="think">El error vuelve al Investigador como retroalimentación. Empieza la ronda 2.</div>, d: 1200 },
    { w: 'inv', h: <div className="think"><span className="k t">Thought</span>The previous solution did not work because it used <code>replace</code>… We need the indices of the first and last occurrences.</div>, d: 1800 },
    { w: 'inv', h: <><div className="think"><span className="k a">Action</span>python[…]</div><pre className="code">{CODE_OK}</pre></>, d: 1900 },
    { w: 'sys', h: <div className="think"><span className="k o">Observation</span>ok <span className="muted">(la escribe el sistema, nunca el modelo)</span></div>, d: 1200 },
    { w: 'aud', mood: 'ok', h: <div className="verdict ok"><b>APROBADO</b><span>Ronda 2 · todas las pruebas pasaron.</span></div>, d: 1400 },
    { w: 'red', h: <><div className="final">Entrega la función que se ejecutó, sin reescribirla.</div><div className="meta"><span>2 rondas</span><span>fidelidad 1,0</span><span>96 s</span></div></>, d: 0 },
  ] },
  wiki: { tab: 'Pregunta de Wikipedia', q: 'how big is bmc software in houston, tx', tag: 'pregunta de WikiQA', steps: [
    { w: 'sys', h: <div className="tool"><div className="tc"><i />Base vectorial · 3 fragmentos</div><div className="tc"><i />Web · 2 resultados</div></div>, d: 1200 },
    { w: 'inv', h: <div className="think"><span className="k t">Thought</span>The size of BMC Software in Houston is related to the number of employees.</div>, d: 1400 },
    { w: 'inv', h: <div className="think"><span className="k a">Action</span>kb[size of BMC Software in Houston, TX]</div>, d: 1100 },
    { w: 'sys', h: <div className="think"><span className="k o">Observation</span>[BMC Software] Employing over 6,000, BMC is often credited with pioneering the BSM concept…</div>, d: 1500 },
    { w: 'aud', mood: 'ok', h: <div className="verdict ok"><b>APROBADO</b><span>Ronda 1 · la evidencia recuperada respalda la respuesta.</span></div>, d: 1400 },
    { w: 'red', h: <><div className="final">BMC Software in Houston, TX has an employee base of over 6,000 people.<br /><span className="src">Fuente · BMC Software</span></div><div className="meta"><span>1 ronda</span><span>fidelidad 1,0</span><span>19,6 s</span></div></>, d: 0 },
  ] },
}
export const WHO = { inv: ['Investigador', 'i'], aud: ['Auditor', 'a2'], red: ['Redactor', 'r'], sys: ['Sistema', 's'] }
