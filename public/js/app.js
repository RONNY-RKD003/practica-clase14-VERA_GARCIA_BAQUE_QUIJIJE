// public/js/app.js
const formulario = document.querySelector('#form-producto');
const campoId = document.querySelector('#producto-id');
const estado = document.querySelector('#estado');

const API_URL = '/api/productos';
const campoNombre = document.querySelector('#nombre');
const campoDescripcion = document.querySelector('#descripcion');
const campoPrecio = document.querySelector('#precio');

const formLogin = document.querySelector('#form-login');
const formRegistro = document.querySelector('#form-registro');
const formulariosAuth = document.querySelector('#formularios-auth');
const sesion = document.querySelector('#sesion');
const btnCerrarSesion = document.querySelector('#btn-cerrar-sesion');
const seccionAdmin = document.querySelector('#seccion-admin');
const lista = document.querySelector('#lista-productos');

// Parte 6 (Semana 13): sesión y encabezados Authorization
async function iniciarSesion(correo, password) {
  const respuesta = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password })
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.mensaje || 'Error al iniciar sesión');

  sessionStorage.setItem('token', datos.token);
  sessionStorage.setItem('usuario', JSON.stringify(datos.usuario));
  return datos.usuario;
}

async function registrarUsuario(nombre, correo, password) {
  const respuesta = await fetch('/api/auth/registro', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, correo, password })
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.mensaje || 'Error al registrar usuario');
  return datos;
}

function encabezadosAuth() {
  const token = sessionStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function obtenerUsuarioActual() {
  try {
    return JSON.parse(sessionStorage.getItem('usuario') || 'null');
  } catch {
    return null;
  }
}

function actualizarInterfaz() {
  const usuario = obtenerUsuarioActual();
  const esAdmin = usuario?.rol === 'admin';

  seccionAdmin.hidden = !esAdmin;
  formulariosAuth.hidden = Boolean(usuario);
  btnCerrarSesion.hidden = !usuario;
  sesion.textContent = usuario
    ? `Sesión: ${usuario.nombre} (${usuario.rol})`
    : 'No ha iniciado sesión';
}

// CRUD de productos
async function listarProductos() {
  const respuesta = await fetch(API_URL);
  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar los productos');
  }
  return respuesta.json();
}

async function guardarProducto(producto, id) {
  const url = id ? `${API_URL}/${id}` : API_URL;
  const metodo = id ? 'PUT' : 'POST';

  const respuesta = await fetch(url, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...encabezadosAuth()
    },
    body: JSON.stringify(producto)
  });

  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || datos.mensaje || 'No se pudo guardar el producto');
  }
  return datos;
}

async function eliminarProducto(id) {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      ...encabezadosAuth()
    }
  });

  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || datos.mensaje || 'No se pudo eliminar el producto');
  }
  return datos;
}

function crearBoton(texto, alHacerClic) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.textContent = texto;
  boton.addEventListener('click', alHacerClic);
  return boton;
}

function pintarProductos(productos) {
  lista.innerHTML = '';

  if (productos.length === 0) {
    const vacio = document.createElement('li');
    vacio.textContent = 'No hay productos registrados.';
    lista.appendChild(vacio);
    return;
  }

  const esAdmin = obtenerUsuarioActual()?.rol === 'admin';

  for (const producto of productos) {
    const item = document.createElement('li');

    const info = document.createElement('span');
    const descripcionTexto = producto.descripcion ? ` — ${producto.descripcion}` : '';
    info.textContent = `${producto.nombre}${descripcionTexto} ($${Number(producto.precio).toFixed(2)})`;
    info.style.flex = '1';

    item.append(info);

    if (esAdmin) {
      const btnEditar = crearBoton('Editar', () => {
        campoId.value = producto.id;
        campoNombre.value = producto.nombre;
        campoDescripcion.value = producto.descripcion || '';
        campoPrecio.value = producto.precio;
        estado.textContent = `Editando: ${producto.nombre}`;
        campoNombre.focus();
      });

      const btnEliminar = crearBoton('Eliminar', async () => {
        try {
          await eliminarProducto(producto.id);
          if (campoId.value === String(producto.id)) {
            formulario.reset();
            campoId.value = '';
          }
          estado.textContent = 'Producto eliminado.';
          await cargarYMostrarProductos();
        } catch (err) {
          estado.textContent = err.message;
        }
      });

      item.append(btnEditar, btnEliminar);
    }

    lista.appendChild(item);
  }
}

async function cargarYMostrarProductos() {
  try {
    const productos = await listarProductos();
    pintarProductos(productos);
  } catch (err) {
    estado.textContent = err.message;
  }
}

formLogin.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const correo = document.querySelector('#login-correo').value.trim();
  const password = document.querySelector('#login-password').value;

  try {
    const usuario = await iniciarSesion(correo, password);
    formLogin.reset();
    actualizarInterfaz();
    estado.textContent = `Bienvenido, ${usuario.nombre}.`;
    await cargarYMostrarProductos();
  } catch (err) {
    estado.textContent = err.message;
  }
});

formRegistro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const nombre = document.querySelector('#registro-nombre').value.trim();
  const correo = document.querySelector('#registro-correo').value.trim();
  const password = document.querySelector('#registro-password').value;

  try {
    await registrarUsuario(nombre, correo, password);
    formRegistro.reset();
    estado.textContent = 'Cuenta creada. Ahora puedes iniciar sesión.';
  } catch (err) {
    estado.textContent = err.message;
  }
});

btnCerrarSesion.addEventListener('click', async () => {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('usuario');
  formulario.reset();
  campoId.value = '';
  actualizarInterfaz();
  estado.textContent = 'Sesión cerrada.';
  await cargarYMostrarProductos();
});

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const id = campoId.value;
  const producto = {
    nombre: campoNombre.value.trim(),
    descripcion: campoDescripcion.value.trim(),
    precio: Number(campoPrecio.value)
  };

  try {
    await guardarProducto(producto, id);
    formulario.reset();
    campoId.value = '';
    estado.textContent = id ? 'Producto actualizado.' : 'Producto guardado.';
    await cargarYMostrarProductos();
  } catch (err) {
    estado.textContent = err.message;
  }
});

actualizarInterfaz();
cargarYMostrarProductos();
