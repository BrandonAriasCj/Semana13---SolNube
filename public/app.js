const API_URL = '/api/contactos';

let editandoId = null;

// Elementos del DOM
const form = document.getElementById('contacto-form');
const formTitle = document.getElementById('form-title');
const btnCancelar = document.getElementById('btn-cancelar');
const contactosLista = document.getElementById('contactos-lista');
const mensajeVacio = document.getElementById('mensaje-vacio');

// Cargar contactos al iniciar
document.addEventListener('DOMContentLoaded', () => {
    cargarContactos();
});

// Enviar formulario
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('nombre', document.getElementById('nombre').value);
    formData.append('apellidos', document.getElementById('apellidos').value);
    formData.append('correo', document.getElementById('correo').value);
    formData.append('fecha_nac', document.getElementById('fecha_nac').value);
    
    const fotoInput = document.getElementById('foto');
    if (fotoInput.files[0]) {
        formData.append('foto', fotoInput.files[0]);
    }

    try {
        if (editandoId) {
            await actualizarContacto(editandoId, formData);
        } else {
            await crearContacto(formData);
        }
        
        form.reset();
        cancelarEdicion();
        cargarContactos();
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// Cancelar edición
btnCancelar.addEventListener('click', cancelarEdicion);

function cancelarEdicion() {
    editandoId = null;
    formTitle.textContent = 'Agregar Contacto';
    btnCancelar.classList.remove('visible');
    form.reset();
    document.getElementById('foto').required = true;
}

// Crear contacto
async function crearContacto(formData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        body: formData
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear contacto');
    }
    
    return response.json();
}

// Cargar contactos
async function cargarContactos() {
    try {
        const response = await fetch(API_URL);
        const contactos = await response.json();
        
        if (contactos.length === 0) {
            mensajeVacio.classList.remove('hidden');
            contactosLista.innerHTML = '';
        } else {
            mensajeVacio.classList.add('hidden');
            mostrarContactos(contactos);
        }
    } catch (error) {
        console.error('Error al cargar contactos:', error);
    }
}

// Mostrar contactos
function mostrarContactos(contactos) {
    contactosLista.innerHTML = contactos.map(contacto => `
        <div class="contacto-card">
            <img src="${contacto.foto}" alt="${contacto.nombre}" class="contacto-foto">
            <h3>${contacto.nombre} ${contacto.apellidos}</h3>
            <p class="correo">${contacto.correo}</p>
            <p>📅 ${formatearFecha(contacto.fecha_nac)}</p>
            <div class="contacto-actions">
                <button class="btn-small btn-edit" onclick="editarContacto('${contacto.id}')">
                    ✏️ Editar
                </button>
                <button class="btn-small btn-delete" onclick="eliminarContacto('${contacto.id}')">
                    🗑️ Eliminar
                </button>
            </div>
        </div>
    `).join('');
}

// Editar contacto
async function editarContacto(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const contacto = await response.json();
        
        document.getElementById('nombre').value = contacto.nombre;
        document.getElementById('apellidos').value = contacto.apellidos;
        document.getElementById('correo').value = contacto.correo;
        document.getElementById('fecha_nac').value = contacto.fecha_nac;
        
        editandoId = id;
        formTitle.textContent = 'Editar Contacto';
        btnCancelar.classList.add('visible');
        document.getElementById('foto').required = false;
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        alert('Error al cargar contacto: ' + error.message);
    }
}

// Actualizar contacto
async function actualizarContacto(id, formData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        body: formData
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al actualizar contacto');
    }
    
    return response.json();
}

// Eliminar contacto
async function eliminarContacto(id) {
    if (!confirm('¿Estás seguro de eliminar este contacto?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Error al eliminar contacto');
        }
        
        cargarContactos();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Formatear fecha
function formatearFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}
