// ========== Variables de elementos ==========
const form = document.getElementById("form-viaje");
const nombre = document.getElementById("nombre");
const destino = document.getElementById("destino");
const salida = document.getElementById("salida");
const regreso = document.getElementById("regreso");
const email = document.getElementById("email");
const nuevaTarea = document.getElementById("nueva-tarea");
const btnAgregar = document.getElementById("btn-agregar");
const listaTareas = document.getElementById("lista-tareas");

// Secciones
const infoViaje = document.getElementById("info-viaje");
const tareasSection = document.getElementById("tareas-section");
const climaSection = document.getElementById("clima");

// Campos info viaje
const infoNombre = document.getElementById("info-nombre");
const infoDestino = document.getElementById("info-destino");
const infoFechas = document.getElementById("info-fechas");
const infoEmail = document.getElementById("info-email");

// Clima
const ciudadTxt = document.getElementById("ciudad");
const tempTxt = document.getElementById("temp");
const estadoTxt = document.getElementById("estado");
const iconoClima = document.getElementById("icono");

let viaje = JSON.parse(localStorage.getItem("viaje")) || null;

infoViaje.style.display = "none";
tareasSection.style.display = "none";
climaSection.style.display = "none";

function validar() {
  let valido = true;
  if (nombre.value.length < 3) valido = false;
  if (!destino.value) valido = false;
  if (!salida.value || new Date(salida.value) < new Date()) valido = false;
  if (!regreso.value || new Date(regreso.value) <= new Date(salida.value)) valido = false;
  if (!email.value.includes("@")) valido = false;
  return valido;
}

// Guardar viaje
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!validar()) {
    alert("Corrige los campos para continuar");
    return;
  }

  viaje = {
    id: Date.now(),
    nombre: nombre.value,
    destino: destino.value,
    salida: salida.value,
    regreso: regreso.value,
    email: email.value,
    tareas: []
  };

  localStorage.setItem("viaje", JSON.stringify(viaje));
  mostrarViaje();
  obtenerClima(viaje.destino);
});

// Mostrar Info 
function mostrarViaje() {
  if (!viaje) return;

  infoNombre.textContent = viaje.nombre;
  infoDestino.textContent = viaje.destino;
  infoFechas.textContent = `${viaje.salida} a ${viaje.regreso}`;
  infoEmail.textContent = viaje.email;

  infoViaje.style.display = "block";
  tareasSection.style.display = "block";
  climaSection.style.display = "block";

  mostrarTareas();
}

// Manejo de Tareas
btnAgregar.addEventListener("click", () => {
  if (!nuevaTarea.value) return;

  const tarea = {
    id: Date.now(),
    descripcion: nuevaTarea.value,
    completado: false
  };

  viaje.tareas.push(tarea);
  localStorage.setItem("viaje", JSON.stringify(viaje));
  nuevaTarea.value = "";
  mostrarTareas();
});

function mostrarTareas() {
  listaTareas.innerHTML = "";

  viaje.tareas.forEach(t => {
    const li = document.createElement("li");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.completado;
    check.onchange = () => cambiarEstado(t.id);

    const span = document.createElement("span");
    span.textContent = t.descripcion;
    if (t.completado) span.style.textDecoration = "line-through";

    const btn = document.createElement("button");
    btn.textContent = "X";
    btn.onclick = () => eliminarTarea(t.id);

    li.appendChild(check);
    li.appendChild(span);
    li.appendChild(btn);
    listaTareas.appendChild(li);
  });
}

function eliminarTarea(id) {
  viaje.tareas = viaje.tareas.filter(t => t.id !== id);
  localStorage.setItem("viaje", JSON.stringify(viaje));
  mostrarTareas();
}

function cambiarEstado(id) {
  const tarea = viaje.tareas.find(t => t.id === id);
  tarea.completado = !tarea.completado;
  localStorage.setItem("viaje", JSON.stringify(viaje));
  mostrarTareas();
}

// API del Clima 
async function obtenerClima(ciudad) {
  try {
    const key = "948be01d131d414abb600052250311"; 
    const url = `https://api.weatherapi.com/v1/current.json?key=${key}&q=${ciudad}`;
    const res = await fetch(url);
    const data = await res.json();
    console.log(data);

    ciudadTxt.textContent = data.location.name;
    tempTxt.textContent = `Temperatura: ${data.current.temp_c}°C`;
    estadoTxt.textContent = data.current.condition.text;
    iconoClima.src = data.current.condition.icon;
  } catch (e) {
    console.log("Error clima", e);
  }
}

// Mostrar datos si hay guardados al cargar
if (viaje) {
  mostrarViaje();
  obtenerClima(viaje.destino);
}
