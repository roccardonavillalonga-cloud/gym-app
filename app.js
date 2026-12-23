"use strict";
/* Gym de Roc — v1. Vanilla JS, sin frameworks, para que puedas leerlo y tocarlo.
   Tus datos viven en localStorage de este navegador. Exporta en «Más». */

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
const CLAVE = "gymRoc.v1";

function estadoInicial(){
  return { sesiones: [], actual: null,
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

function aviso(txt){ const a=$("#aviso"); a.textContent=txt; a.classList.add("visible");
  setTimeout(()=>a.classList.remove("visible"), 2200); }

/* ---------- Sesión de hoy ---------- */
function rutinaDeHoy(){ return SEMANA[new Date().getDay()]; }
function nuevaSesion(rutina){
  return { id: Date.now(), fecha: hoyISO(), rutina,
    ejercicios: RUTINAS[rutina].ejercicios.map(([nombre,n]) => ({
      nombre, series: Array.from({length:n}, () => ({kg:"", reps:""})) })) };
}
function asegurarSesion(){
  if (!estado.actual){
    const r = rutinaDeHoy();
    estado.actual = nuevaSesion(r === "descanso" ? "push" : r);
    guardar();
  }
}
function sesionAnterior(nombre){
  for (let i = estado.sesiones.length-1; i >= 0; i--){
    const e = estado.sesiones[i].ejercicios.find(x => x.nombre === nombre);
    if (e && e.series.some(s => s.kg !== "" || s.reps !== ""))
      return { fecha: estado.sesiones[i].fecha, series: e.series };
  }
  return null;
}
const fmtSerie = s => `${s.kg || "–"} kg × ${s.reps || "–"}`;

function pintarHoy(){
  asegurarSesion();
  const rHoy = rutinaDeHoy();
  $("#selector-rutina").innerHTML = Object.entries(RUTINAS).map(([id,r]) =>
    `<button data-rutina="${id}" class="${estado.actual.rutina===id?"activo":""}">
       ${r.nombre}${rHoy===id?" · hoy":""}</button>`).join("");
  document.querySelectorAll("[data-rutina]").forEach(b => b.onclick = () => {
    if (b.dataset.rutina === estado.actual.rutina) return;
    const hayDatos = estado.actual.ejercicios.some(e => e.series.some(s => s.kg||s.reps));
    if (hayDatos && !confirm("Cambiar de rutina borra lo apuntado en esta sesión. ¿Seguir?")) return;
    estado.actual = nuevaSesion(b.dataset.rutina); guardar(); pintarHoy();
  });
  const tocaCrunch = estado.sesiones.length % 2 === 1;
  $("#nota-dia").textContent =
    (rHoy === "descanso" ? "Hoy es descanso en tu semana, pero puedes entrenar lo que quieras. " : "") +
    (tocaCrunch ? "Hoy toca crunches en máquina al acabar (cada 2 sesiones)." :
                  "Crunches en máquina: la próxima sesión.");
  $("#ejercicios").innerHTML = estado.actual.ejercicios.map((e,ei) => {
    const ant = sesionAnterior(e.nombre);
    return `<article class="ejercicio"><h3>${esc(e.nombre)}</h3>
      <p class="anterior">${ant ? `Anterior (${ant.fecha}): <b>${ant.series.map(fmtSerie).join(" · ")}</b>`
                                 : "Sin registro anterior. Hoy marcas la referencia."}</p>
      ${e.series.map((s,si) => `<div class="serie"><span class="num">${si+1}</span>
        <span><label>kg</label><input inputmode="decimal" data-e="${ei}" data-s="${si}" data-campo="kg" value="${esc(s.kg)}" placeholder="0"></span>
        <span><label>reps</label><input inputmode="numeric" data-e="${ei}" data-s="${si}" data-campo="reps" value="${esc(s.reps)}" placeholder="0"></span>
        <button class="quitar" data-quitar="${ei}:${si}" aria-label="Quitar serie">✕</button></div>`).join("")}
      <button class="anadir" data-anadir="${ei}">＋ Añadir serie</button></article>`;
  }).join("");
  document.querySelectorAll(".serie input").forEach(inp => inp.oninput = () => {
    estado.actual.ejercicios[+inp.dataset.e].series[+inp.dataset.s][inp.dataset.campo] =
      inp.value.replace(",", ".");
    guardar(); // autosave
  });
  document.querySelectorAll("[data-anadir]").forEach(b => b.onclick = () => {
    estado.actual.ejercicios[+b.dataset.anadir].series.push({kg:"",reps:""});
    guardar(); pintarHoy();
  });
  document.querySelectorAll("[data-quitar]").forEach(b => b.onclick = () => {
    const [ei,si] = b.dataset.quitar.split(":").map(Number);
    estado.actual.ejercicios[ei].series.splice(si,1); guardar(); pintarHoy();
  });
  pintarRecordatoriosHoy();
}
$("#btn-terminar").onclick = () => {
  const s = estado.actual;
  s.ejercicios = s.ejercicios.map(e => ({...e,
    series: e.series.filter(x => x.kg !== "" || x.reps !== "")}))
    .filter(e => e.series.length);
  if (!s.ejercicios.length) return aviso("Apunta alguna serie primero 💪");
  estado.sesiones.push(s); estado.actual = null; guardar();
  aviso("Sesión guardada ✅"); pintarTodo();
};
$("#btn-descartar").onclick = () => {
  if (confirm("¿Descartar la sesión sin guardar?")){ estado.actual=null; guardar(); pintarHoy(); }
};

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
    : `<p class="vacio">Sin recordatorios.</p>`;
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

/* ---------- Progreso e historial ---------- */
function datosEjercicio(nombre){
  return estado.sesiones.flatMap(s => {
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
    const n = estado.sesiones.filter(s => { const f=new Date(s.fecha+"T12:00"); return f>=ini && f<fin; }).length;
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
    ? `<div class="fila"><span>Mejor serie histórica</span><b>${mejor.kg} kg × ${mejor.reps}</b></div>
       <div class="fila"><span>Sesiones registradas</span><b>${datos.length}</b></div>
       <div class="fila"><span>Última vez</span><b>${datos[datos.length-1].fecha}</b></div>`
    : "Todavía sin datos de este ejercicio. Registra una sesión y aquí verás tu progreso.";
  dibujarGrafica(datos);
}
function dibujarGrafica(datos){
  const c = $("#grafica"), ctx = c.getContext("2d"), W=c.width, H=c.height, pad=36;
  ctx.clearRect(0,0,W,H); ctx.font="15px system-ui"; ctx.fillStyle="#9db3a3";
  if (!datos.length){ ctx.fillText("Sin datos todavía", pad, H/2); return; }
  const maxV = Math.max(...datos.map(d=>d.volumen),1), maxP = Math.max(...datos.map(d=>d.mejorPeso),1);
  const paso = (W-2*pad)/Math.max(datos.length,1), ancho = Math.min(42, paso*.55);
  datos.forEach((d,i) => { const x=pad+paso*i+paso/2, h=(H-2*pad)*d.volumen/maxV;
    ctx.fillStyle="#1f6b40"; ctx.fillRect(x-ancho/2, H-pad-h, ancho, h);
    ctx.fillStyle="#9db3a3"; ctx.textAlign="center";
    ctx.fillText(d.fecha.slice(5), x, H-12); });
  ctx.strokeStyle="#2fbf71"; ctx.lineWidth=3; ctx.beginPath();
  datos.forEach((d,i) => { const x=pad+paso*i+paso/2, y=H-pad-(H-2*pad)*d.mejorPeso/maxP;
    i?ctx.lineTo(x,y):ctx.moveTo(x,y); ctx.fillStyle="#2fbf71";
    ctx.beginPath(); ctx.arc(x,y,4,0,7); ctx.fill(); ctx.beginPath();
    if (i<datos.length-1){ const n=datos[i+1];
      ctx.moveTo(x,y); ctx.lineTo(pad+paso*(i+1)+paso/2, H-pad-(H-2*pad)*n.mejorPeso/maxP); ctx.stroke(); }});
  ctx.fillStyle="#b9f4d2"; ctx.textAlign="left";
  ctx.fillText(`mejor peso máx: ${maxP} kg`, pad, 22);
}
$("#sel-ejercicio").onchange = pintarProgreso;

function pintarHistorial(){
  $("#historial").innerHTML = estado.sesiones.length
    ? [...estado.sesiones].reverse().map(s => `<article class="sesion">
        <details><summary>${s.fecha} · ${esc(RUTINAS[s.rutina]?.nombre || s.rutina)}</summary>
        <ul>${s.ejercicios.map(e=>`<li><b>${esc(e.nombre)}:</b> ${e.series.map(fmtSerie).join(" · ")}</li>`).join("")}</ul>
        <button data-borrar-sesion="${s.id}">Borrar sesión</button></details></article>`).join("")
    : `<p class="vacio">Aún no hay sesiones guardadas. La primera cuenta doble. 💪</p>`;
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
    lineas.push(`## ${s.fecha} — ${RUTINAS[s.rutina]?.nombre || s.rutina}`,"");
    for (const e of s.ejercicios)
      lineas.push(`- **${e.nombre}:** ${e.series.map(fmtSerie).join(" · ")}`);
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
  window.scrollTo({top:0});
});
function pintarTodo(){
  $("#fecha").textContent = new Date().toLocaleDateString("es-ES",
    {weekday:"long",day:"numeric",month:"long"});
  $("#racha").textContent = `${estado.sesiones.length} sesiones`;
  pintarHoy(); pintarProgreso(); pintarHistorial(); pintarRecordatorios();
}
pintarTodo();

/* Exportado solo para las pruebas con Node (en el navegador no hace nada). */
if (typeof module !== "undefined") module.exports = { RUTINAS, SEMANA, estadoInicial };
