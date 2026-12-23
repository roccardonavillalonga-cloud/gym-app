"use strict";
/* Gym de Roc — v2. Vanilla JS, sin frameworks, para que puedas leerlo y tocarlo.
   Tus datos viven en localStorage de este navegador. Exporta en «Más».
   v2: apartado provisional «En casa» (Navidad–10 ene), botones +/− entre
   series, temporizador de descanso y sesiones de casa separadas del progreso. */

/* ---------- Rutina del gym (la tuya, exacta) ---------- */
const RUTINAS = {
  push:   { nombre: "Push", ejercicios: [
    ["Press inclinado con mancuernas",4],["Press plano en máquina",4],
    ["Cable crossover pecho bajo",3],["Elevaciones laterales",3],
    ["Press militar en máquina",3],["Extensión de tríceps",3]] },
  pull:   { nombre: "Pull", ejercicios: [
    ["Jalón al pecho neutro",4],["Remo T",3],["Remo sentado en polea",3],
    ["Peck deck inversa",2],["Face pull",2],["Pull over",2],
    ["Curl de bíceps inclinado",3]] },
  pierna: { nombre: "Pierna", ejercicios: [
    ["Prensa o sentadilla con barra",4],["Peso muerto rumano",3],
    ["Extensión de cuádriceps en máquina",3],["Extensión de isquio sentado",3],
    ["Hip thrust",3],["Elevación de gemelos",3]] },
  torso:  { nombre: "Torso", ejercicios: [
    ["Press inclinado",3],["Press plano",3],["Jalón al pecho",3],
    ["Remo sentado en polea o T",3],["Crossover pecho bajo",3],["Pull over",3]] },
  brazo:  { nombre: "Hombro + Brazo + Pierna ligera", ejercicios: [
    ["Elevaciones laterales en polea",3],["Curl predicador en máquina",3],
    ["Curl martillo",3],["Extensión de tríceps trasnuca",3],
    ["Extensión de tríceps en polea",3],["Extensión de cuádriceps",2],
    ["Extensión de isquios",2]] },
};
/* getDay(): 0=domingo … 6=sábado */
const SEMANA = ["descanso","push","pull","pierna","descanso","torso","brazo"];

/* ---------- Plan provisional de casa (sin pierna) ----------
   Cada ejercicio: [nombre, series, nota, unidad] — unidad "reps" o "s".
   El campo kg en casa es el lastre (mochila, mancuerna…); vacío = peso corporal. */
const CASA = {
  sinMaterial: { nombre: "Sin material · hasta 31 dic", nota:
    "3-4 días, 25-35 min. Flexiones dejando 1-2 reps en reserva. Descansos 60-90 s.",
    ejercicios: [
      ["Flexiones",4,"Deja 1-2 reps en reserva"],
      ["Pike push-ups",3,"Hombro, pies en el suelo o en alto"],
      ["Remo en mesa o con mochila",3,"Espalda, aprieta al final"],
      ["Puente de glúteo a una pierna",3,"Por pierna, pausa arriba"],
      ["Core · crunch",2,"Objetivo 15"],
      ["Core · elevaciones de piernas",2,"Objetivo 12"],
      ["Core · plancha",2,"Objetivo 40 s","s"] ] },
  conPesas: { nombre: "Pesas y dominadas · 1-10 ene", nota:
    "4 días alternos, sin banco. Dominadas: negativas lentas si salen pocas. Descansos 60-90 s.",
    ejercicios: [
      ["Dominadas",4,"Negativas lentas si salen pocas"],
      ["Flexiones lastradas o pies en alto",4,"Lastre en mochila si puedes"],
      ["Press militar de pie",3,"Con mancuernas, sin arquear"],
      ["Remo con mancuerna en silla",3,"Por brazo, espalda recta"],
      ["Curl de bíceps",2,""],
      ["Extensión de tríceps sobre la cabeza",2,""],
      ["Core · crunch",2,"Objetivo 15"],
      ["Core · elevaciones de piernas",2,"Objetivo 12"],
      ["Core · plancha",2,"Objetivo 40 s","s"] ] },
};

const CLAVE = "gymRoc.v1"; // misma clave que v1: tus datos se conservan

function estadoInicial(){
  return { sesiones: [], actual: null, actualCasa: null,
    recordatorios: [
      { id:"creatina", texto:"💊 Tómate la creatina", hechoEl:"" },
      { id:"pesarse",  texto:"⚖️ Pésate", hechoEl:"" } ] };
}
function cargar(){
  try { const e = JSON.parse(localStorage.getItem(CLAVE));
        if (e && Array.isArray(e.sesiones)) return Object.assign(estadoInicial(), e);
  } catch(_){}
  return estadoInicial();
}
let estado = cargar();
function guardar(){ localStorage.setItem(CLAVE, JSON.stringify(estado)); }
const hoyISO = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD local
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const esCasa = s => s.tipo === "casa" || s.rutina in CASA;
const nombreSesion = s => esCasa(s)
  ? "🏠 " + (CASA[s.rutina]?.nombre || s.rutina)
  : (RUTINAS[s.rutina]?.nombre || s.rutina);

function aviso(txt){ const a=$("#aviso"); a.textContent=txt; a.classList.add("visible");
  setTimeout(()=>a.classList.remove("visible"), 2200); }

/* ---------- Crear sesiones ---------- */
function rutinaDeHoy(){ return SEMANA[new Date().getDay()]; }
function nuevaSesion(rutina, tipo){
  const def = tipo === "casa" ? CASA[rutina] : RUTINAS[rutina];
  return { id: Date.now(), fecha: hoyISO(), rutina, tipo,
    ejercicios: def.ejercicios.map(([nombre,n,nota,unidad]) => ({
      nombre, nota: nota || "", unidad: unidad || "reps",
      series: Array.from({length:n}, () => ({kg:"", reps:""})) })) };
}
function asegurarSesiones(){
  if (!estado.actual){
    const r = rutinaDeHoy();
    estado.actual = nuevaSesion(r === "descanso" ? "push" : r, "gym");
  }
  if (!estado.actualCasa){
    /* Antes del 1 de enero sugiere sin material; después, con pesas. */
    estado.actualCasa = nuevaSesion(hoyISO() < "2027-01-01" ? "sinMaterial" : "conPesas", "casa");
  }
  guardar();
}
function sesionAnterior(nombre, tipo){
  for (let i = estado.sesiones.length-1; i >= 0; i--){
    const s = estado.sesiones[i];
    if (esCasa(s) !== (tipo === "casa")) continue; // casa y gym no se mezclan
    const e = s.ejercicios.find(x => x.nombre === nombre);
    if (e && e.series.some(x => x.kg !== "" || x.reps !== ""))
      return { fecha: s.fecha, series: e.series };
  }
  return null;
}
const fmtSerie = (s, unidad) =>
  `${s.kg ? s.kg + " kg × " : ""}${s.reps || "–"}${unidad === "s" ? " s" : ""}`;

/* ---------- Pintar una sesión (gym o casa) ---------- */
function pintarSesion(contenedor, sesion, tipo){
  const etiquetaKg = tipo === "casa" ? "lastre kg" : "kg";
  contenedor.innerHTML = sesion.ejercicios.map((e,ei) => {
    const ant = sesionAnterior(e.nombre, tipo);
    const hechas = e.series.filter(s => s.reps !== "").length;
    return `<article class="ejercicio">
      <div class="ej-cabecera"><h3>${esc(e.nombre)}</h3>
        <span class="ej-progreso ${hechas===e.series.length && hechas ? "completo" : ""}">${hechas}/${e.series.length}</span></div>
      ${e.nota ? `<p class="ej-nota">${esc(e.nota)}</p>` : ""}
      <p class="anterior">${ant
        ? `Anterior (${ant.fecha}): <b>${ant.series.map(s=>fmtSerie(s,e.unidad)).join(" · ")}</b>
           <button class="copiar" data-copiar="${tipo}:${ei}">Copiar</button>`
        : "Sin registro anterior. Hoy marcas la referencia."}</p>
      ${e.series.map((s,si) => `<div class="serie ${s.reps!==""?"hecha":""}">
        <span class="num">${si+1}</span>
        <span class="campo"><label>${etiquetaKg}</label>
          <span class="stepper">
            <button data-paso="${tipo}:${ei}:${si}:kg:-2.5" aria-label="Menos peso">−</button>
            <input inputmode="decimal" data-ambito="${tipo}" data-e="${ei}" data-s="${si}" data-campo="kg" value="${esc(s.kg)}" placeholder="0">
            <button data-paso="${tipo}:${ei}:${si}:kg:2.5" aria-label="Más peso">＋</button>
          </span></span>
        <span class="campo"><label>${e.unidad === "s" ? "segundos" : "reps"}</label>
          <span class="stepper">
            <button data-paso="${tipo}:${ei}:${si}:reps:-1" aria-label="Menos repeticiones">−</button>
            <input inputmode="numeric" data-ambito="${tipo}" data-e="${ei}" data-s="${si}" data-campo="reps" value="${esc(s.reps)}" placeholder="0">
            <button data-paso="${tipo}:${ei}:${si}:reps:1" aria-label="Más repeticiones">＋</button>
          </span></span>
        <button class="quitar" data-quitar="${tipo}:${ei}:${si}" aria-label="Quitar serie">✕</button>
      </div>`).join("")}
      <button class="anadir" data-anadir="${tipo}:${ei}">＋ Añadir serie</button>
    </article>`;
  }).join("");
  enlazarSesion(contenedor);
}
function sesionDe(tipo){ return tipo === "casa" ? estado.actualCasa : estado.actual; }
function repintar(tipo){ tipo === "casa" ? pintarCasa() : pintarHoy(); }

function enlazarSesion(contenedor){
  contenedor.querySelectorAll(".serie input").forEach(inp => inp.oninput = () => {
    sesionDe(inp.dataset.ambito).ejercicios[+inp.dataset.e]
      .series[+inp.dataset.s][inp.dataset.campo] = inp.value.replace(",", ".");
    guardar(); // autosave en cada tecla
    inp.closest(".serie").classList.toggle("hecha",
      sesionDe(inp.dataset.ambito).ejercicios[+inp.dataset.e].series[+inp.dataset.s].reps !== "");
  });
  contenedor.querySelectorAll("[data-paso]").forEach(b => b.onclick = () => {
    const [tipo,ei,si,campo,paso] = b.dataset.paso.split(":");
    const serie = sesionDe(tipo).ejercicios[+ei].series[+si];
    const actual = parseFloat(serie[campo]) || 0;
    const nuevo = Math.max(0, Math.round((actual + parseFloat(paso)) * 10) / 10);
    serie[campo] = nuevo === 0 ? "" : String(nuevo);
    guardar(); repintar(tipo);
  });
  contenedor.querySelectorAll("[data-anadir]").forEach(b => b.onclick = () => {
    const [tipo,ei] = b.dataset.anadir.split(":");
    sesionDe(tipo).ejercicios[+ei].series.push({kg:"",reps:""});
    guardar(); repintar(tipo);
  });
  contenedor.querySelectorAll("[data-quitar]").forEach(b => b.onclick = () => {
    const [tipo,ei,si] = b.dataset.quitar.split(":");
    sesionDe(tipo).ejercicios[+ei].series.splice(+si,1);
    guardar(); repintar(tipo);
  });
  contenedor.querySelectorAll("[data-copiar]").forEach(b => b.onclick = () => {
    const [tipo,ei] = b.dataset.copiar.split(":");
    const ej = sesionDe(tipo).ejercicios[+ei];
    const ant = sesionAnterior(ej.nombre, tipo);
    if (!ant) return;
    ej.series = ant.series.map(s => ({kg:s.kg, reps:s.reps}));
    guardar(); repintar(tipo); aviso("Series anteriores copiadas. A superarlas 💪");
  });
}
function hayDatos(sesion){
  return sesion.ejercicios.some(e => e.series.some(s => s.kg || s.reps));
}
function terminar(tipo){
  const s = sesionDe(tipo);
  const limpia = { ...s, ejercicios: s.ejercicios
    .map(e => ({...e, series: e.series.filter(x => x.kg !== "" || x.reps !== "")}))
    .filter(e => e.series.length) };
  if (!limpia.ejercicios.length) return aviso("Apunta alguna serie primero 💪");
  estado.sesiones.push(limpia);
  /* El borrador siguiente es de la misma rutina: así ves tu referencia
     anterior nada más terminar, sin saltar a la rutina del día. */
  if (tipo === "casa") estado.actualCasa = nuevaSesion(s.rutina, "casa");
  else estado.actual = nuevaSesion(s.rutina, "gym");
  guardar(); aviso(tipo === "casa" ? "Sesión de casa guardada 🏠" : "Sesión guardada ✅");
  pintarTodo();
}
function descartar(tipo){
  if (!confirm("¿Descartar la sesión sin guardar?")) return;
  if (tipo === "casa") estado.actualCasa = null; else estado.actual = null;
  guardar(); pintarTodo();
}

/* ---------- Pestaña Hoy ---------- */
function pintarHoy(){
  asegurarSesiones();
  const rHoy = rutinaDeHoy();
  $("#selector-rutina").innerHTML = Object.entries(RUTINAS).map(([id,r]) =>
    `<button data-rutina="${id}" class="${estado.actual.rutina===id?"activo":""}">
       ${r.nombre}${rHoy===id?" · hoy":""}</button>`).join("");
  document.querySelectorAll("[data-rutina]").forEach(b => b.onclick = () => {
    if (b.dataset.rutina === estado.actual.rutina) return;
    if (hayDatos(estado.actual) &&
        !confirm("Cambiar de rutina borra lo apuntado en esta sesión. ¿Seguir?")) return;
    estado.actual = nuevaSesion(b.dataset.rutina, "gym"); guardar(); pintarHoy();
  });
  const sesionesGym = estado.sesiones.filter(s => !esCasa(s)).length;
  const tocaCrunch = sesionesGym % 2 === 1;
  $("#nota-dia").textContent =
    (rHoy === "descanso" ? "Hoy es descanso en tu semana, pero puedes entrenar lo que quieras. " : "") +
    (tocaCrunch ? "Hoy toca crunches en máquina al acabar (cada 2 sesiones)."
                : "Crunches en máquina: la próxima sesión.");
  pintarSesion($("#ejercicios"), estado.actual, "gym");
  pintarRecordatoriosHoy();
}
$("#btn-terminar").onclick = () => terminar("gym");
$("#btn-descartar").onclick = () => descartar("gym");

/* ---------- Pestaña En casa ---------- */
function pintarCasa(){
  asegurarSesiones();
  $("#selector-casa").innerHTML = Object.entries(CASA).map(([id,r]) =>
    `<button data-casa="${id}" class="${estado.actualCasa.rutina===id?"activo":""}">${r.nombre}</button>`).join("");
  document.querySelectorAll("[data-casa]").forEach(b => b.onclick = () => {
    if (b.dataset.casa === estado.actualCasa.rutina) return;
    if (hayDatos(estado.actualCasa) &&
        !confirm("Cambiar de sesión borra lo apuntado. ¿Seguir?")) return;
    estado.actualCasa = nuevaSesion(b.dataset.casa, "casa"); guardar(); pintarCasa();
  });
  $("#nota-casa").textContent = CASA[estado.actualCasa.rutina].nota +
    " El lastre es opcional: vacío = peso corporal.";
  pintarSesion($("#ejercicios-casa"), estado.actualCasa, "casa");
}
$("#btn-terminar-casa").onclick = () => terminar("casa");
$("#btn-descartar-casa").onclick = () => descartar("casa");

/* ---------- Recordatorios ---------- */
function pintarRecordatoriosHoy(){
  $("#recordatorios-hoy").innerHTML = estado.recordatorios.map(r => {
    const hecho = r.hechoEl === hoyISO();
    return `<div class="recordatorio ${hecho?"hecho":""}"><span>${esc(r.texto)}</span>
      <button data-rec="${r.id}">${hecho?"Deshacer":"Hecho"}</button></div>`;
  }).join("");
  document.querySelectorAll("[data-rec]").forEach(b => b.onclick = () => {
    const r = estado.recordatorios.find(x => x.id === b.dataset.rec);
    r.hechoEl = r.hechoEl === hoyISO() ? "" : hoyISO(); guardar(); pintarRecordatoriosHoy();
  });
}
function pintarRecordatorios(){
  $("#lista-recordatorios").innerHTML = estado.recordatorios.length
    ? estado.recordatorios.map(r => `<div class="tarjeta fila"><span>${esc(r.texto)}</span>
        <button data-borrar-rec="${r.id}">Borrar</button></div>`).join("")
    : `<p class="vacio">Sin recordatorios. Añade el primero aquí abajo.</p>`;
  document.querySelectorAll("[data-borrar-rec]").forEach(b => b.onclick = () => {
    estado.recordatorios = estado.recordatorios.filter(r => r.id !== b.dataset.borrarRec);
    guardar(); pintarRecordatorios(); pintarRecordatoriosHoy();
  });
}
$("#form-recordatorio").onsubmit = ev => {
  ev.preventDefault();
  const texto = $("#nuevo-recordatorio").value.trim(); if (!texto) return;
  estado.recordatorios.push({id:String(Date.now()), texto, hechoEl:""});
  $("#nuevo-recordatorio").value = ""; guardar(); pintarRecordatorios(); pintarRecordatoriosHoy();
};

/* ---------- Temporizador de descanso ---------- */
let tempIntervalo = null, tempRestan = 0;
function pintarTemp(){
  const m = Math.floor(tempRestan/60), s = tempRestan % 60;
  $("#temp-cuenta").textContent = `${m}:${String(s).padStart(2,"0")}`;
  $("#temporizador").classList.toggle("fin", tempRestan === 0);
}
function arrancarTemp(segundos){
  clearInterval(tempIntervalo); tempRestan = segundos; pintarTemp();
  tempIntervalo = setInterval(() => {
    tempRestan = Math.max(0, tempRestan - 1); pintarTemp();
    if (tempRestan === 0){
      clearInterval(tempIntervalo);
      if (navigator.vibrate) navigator.vibrate([200,100,200]);
      aviso("⏱️ Descanso acabado. A por la serie.");
    }
  }, 1000);
}
$("#btn-temporizador").onclick = () => {
  const t = $("#temporizador"); t.hidden = !t.hidden;
  if (!t.hidden && !tempIntervalo) { tempRestan = 90; pintarTemp(); }
};
document.querySelectorAll("[data-temp]").forEach(b =>
  b.onclick = () => arrancarTemp(+b.dataset.temp));
$("#temp-cerrar").onclick = () => {
  clearInterval(tempIntervalo); tempIntervalo = null; $("#temporizador").hidden = true;
};

/* ---------- Progreso (solo gym) e historial ---------- */
function datosEjercicio(nombre){
  return estado.sesiones.filter(s => !esCasa(s)).flatMap(s => {
    const e = s.ejercicios.find(x => x.nombre === nombre); if (!e) return [];
    const nums = e.series.map(x => ({kg:+x.kg||0, reps:+x.reps||0}));
    return [{ fecha:s.fecha,
      mejorPeso: Math.max(0,...nums.map(x=>x.kg)),
      volumen: nums.reduce((t,x)=>t+x.kg*x.reps,0),
      mejorSerie: nums.reduce((m,x)=> x.kg*x.reps > m.kg*m.reps ? x : m, {kg:0,reps:0}) }];
  });
}
function pintarProgreso(){
  const lunes = d => { const x=new Date(d); x.setDate(x.getDate()-((x.getDay()+6)%7)); return x; };
  const base = lunes(new Date());
  $("#constancia").innerHTML = [3,2,1,0].map(atras => {
    const ini = new Date(base); ini.setDate(ini.getDate()-7*atras);
    const fin = new Date(ini); fin.setDate(fin.getDate()+7);
    const n = estado.sesiones.filter(s => !esCasa(s) &&
      (f => f>=ini && f<fin)(new Date(s.fecha+"T12:00"))).length;
    const etiqueta = atras===0 ? "Esta semana" : ini.toLocaleDateString("es-ES",{day:"numeric",month:"short"});
    return `<div class="semana"><span>${etiqueta}</span>
      <span class="barra"><i style="width:${Math.min(100,n/5*100)}%"></i></span><b>${n}/5</b></div>`;
  }).join("");
  const nombres = [...new Set(Object.values(RUTINAS).flatMap(r => r.ejercicios.map(e=>e[0])))];
  const sel = $("#sel-ejercicio"), previo = sel.value;
  sel.innerHTML = nombres.map(n => `<option>${esc(n)}</option>`).join("");
  if (nombres.includes(previo)) sel.value = previo;
  const datos = datosEjercicio(sel.value);
  const mejor = datos.reduce((m,d)=> d.mejorSerie.kg*d.mejorSerie.reps > m.kg*m.reps ? d.mejorSerie : m, {kg:0,reps:0});
  $("#resumen-ejercicio").innerHTML = datos.length
    ? `<div class="fila"><span>🏆 Mejor serie histórica</span><b>${mejor.kg} kg × ${mejor.reps}</b></div>
       <div class="fila"><span>Sesiones registradas</span><b>${datos.length}</b></div>
       <div class="fila"><span>Última vez</span><b>${datos[datos.length-1].fecha}</b></div>`
    : `<p class="vacio-interno">Todavía sin datos de este ejercicio.<br>Registra una sesión de gym y aquí verás tu progreso. 📈</p>`;
  dibujarGrafica(datos);
}
function dibujarGrafica(datos){
  const c = $("#grafica"), ctx = c.getContext("2d"), W=c.width, H=c.height, pad=44;
  ctx.clearRect(0,0,W,H); ctx.font="600 16px system-ui"; ctx.fillStyle="#9db3a3";
  if (!datos.length){
    ctx.textAlign="center";
    ctx.fillText("Sin datos todavía", W/2, H/2 - 10);
    ctx.font="15px system-ui";
    ctx.fillText("Tu primera sesión dibuja la primera barra.", W/2, H/2 + 18);
    return;
  }
  const maxV = Math.max(...datos.map(d=>d.volumen),1), maxP = Math.max(...datos.map(d=>d.mejorPeso),1);
  const paso = (W-2*pad)/Math.max(datos.length,1), ancho = Math.min(46, paso*.55);
  /* rejilla suave */
  ctx.strokeStyle="rgba(157,179,163,.18)"; ctx.lineWidth=1;
  for (let i=0;i<=3;i++){ const y=pad+(H-2*pad)*i/3;
    ctx.beginPath(); ctx.moveTo(pad,y); ctx.lineTo(W-pad,y); ctx.stroke(); }
  datos.forEach((d,i) => { const x=pad+paso*i+paso/2, h=(H-2*pad)*d.volumen/maxV;
    ctx.fillStyle="#1f6b40"; ctx.fillRect(x-ancho/2, H-pad-h, ancho, h);
    ctx.fillStyle="#9db3a3"; ctx.textAlign="center"; ctx.font="14px system-ui";
    ctx.fillText(d.fecha.slice(5), x, H-14); });
  ctx.strokeStyle="#2fbf71"; ctx.lineWidth=3; ctx.beginPath();
  datos.forEach((d,i) => { const x=pad+paso*i+paso/2, y=H-pad-(H-2*pad)*d.mejorPeso/maxP;
    i?ctx.lineTo(x,y):ctx.moveTo(x,y); });
  ctx.stroke();
  datos.forEach((d,i) => { const x=pad+paso*i+paso/2, y=H-pad-(H-2*pad)*d.mejorPeso/maxP;
    ctx.fillStyle="#2fbf71"; ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill();
    ctx.fillStyle="#b9f4d2"; ctx.font="700 14px system-ui";
    ctx.fillText(d.mejorPeso + " kg", x, y-12); });
  ctx.fillStyle="#b9f4d2"; ctx.textAlign="left"; ctx.font="600 15px system-ui";
  ctx.fillText(`Mejor peso máx: ${maxP} kg · volumen máx: ${Math.round(maxV)} kg`, pad, 24);
}
$("#sel-ejercicio").onchange = pintarProgreso;

function pintarHistorial(){
  $("#historial").innerHTML = estado.sesiones.length
    ? [...estado.sesiones].reverse().map(s => `<article class="sesion ${esCasa(s)?"casa":""}">
        <details><summary><span>${s.fecha} · ${esc(nombreSesion(s))}</span>
          <span class="badge ${esCasa(s)?"badge-casa":"badge-gym"}">${esCasa(s)?"casa":"gym"}</span></summary>
        <ul>${s.ejercicios.map(e=>`<li><b>${esc(e.nombre)}:</b> ${e.series.map(x=>fmtSerie(x,e.unidad)).join(" · ")}</li>`).join("")}</ul>
        <button data-borrar-sesion="${s.id}">Borrar sesión</button></details></article>`).join("")
    : `<p class="vacio">Aún no hay sesiones guardadas.<br>La primera cuenta doble. 💪</p>`;
  document.querySelectorAll("[data-borrar-sesion]").forEach(b => b.onclick = () => {
    if (!confirm("¿Borrar esta sesión del historial?")) return;
    estado.sesiones = estado.sesiones.filter(s => s.id !== +b.dataset.borrarSesion);
    guardar(); pintarTodo();
  });
}

/* ---------- Exportar / importar ---------- */
function descargar(nombre, texto, tipo){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([texto],{type:tipo})); a.download = nombre; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}
function aMarkdown(){
  const lineas = ["# Historial de gym de Roc","",`Exportado el ${hoyISO()}.`,""];
  for (const s of estado.sesiones){
    lineas.push(`## ${s.fecha} — ${nombreSesion(s)}`,"");
    for (const e of s.ejercicios)
      lineas.push(`- **${e.nombre}:** ${e.series.map(x=>fmtSerie(x,e.unidad)).join(" · ")}`);
    lineas.push("");
  }
  return lineas.join("\n");
}
$("#btn-export-json").onclick = () =>
  descargar(`gym-roc-${hoyISO()}.json`, JSON.stringify(estado,null,2), "application/json");
$("#btn-export-md").onclick = () =>
  descargar(`gym-roc-${hoyISO()}.md`, aMarkdown(), "text/markdown");
$("#input-import").onchange = async ev => {
  const f = ev.target.files[0]; if (!f) return;
  try {
    const datos = JSON.parse(await f.text());
    if (!Array.isArray(datos.sesiones)) throw new Error("formato");
    if (!confirm(`Importar ${datos.sesiones.length} sesiones? Sustituye los datos actuales.`)) return;
    estado = Object.assign(estadoInicial(), datos); guardar(); pintarTodo(); aviso("Datos importados ✅");
  } catch(_){ aviso("Ese archivo no vale ❌"); }
  ev.target.value = "";
};

/* ---------- Arranque ---------- */
document.querySelectorAll("nav button").forEach(b => b.onclick = () => {
  document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("activo",x===b));
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("activa",t.id==="tab-"+b.dataset.tab));
  if (b.dataset.tab==="progreso") pintarProgreso();
  if (b.dataset.tab==="historial") pintarHistorial();
  if (b.dataset.tab==="casa") pintarCasa();
  window.scrollTo({top:0});
});
function pintarTodo(){
  $("#fecha").textContent = new Date().toLocaleDateString("es-ES",
    {weekday:"long",day:"numeric",month:"long"});
  const gym = estado.sesiones.filter(s=>!esCasa(s)).length;
  const casa = estado.sesiones.length - gym;
  $("#racha").textContent = casa ? `${gym} gym · ${casa} casa` : `${gym} sesiones`;
  pintarHoy(); pintarCasa(); pintarProgreso(); pintarHistorial(); pintarRecordatorios();
}
pintarTodo();

/* Exportado solo para las pruebas con Node (en el navegador no hace nada). */
if (typeof module !== "undefined")
  module.exports = { RUTINAS, CASA, SEMANA, estadoInicial };
