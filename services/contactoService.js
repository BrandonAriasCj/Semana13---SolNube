const Contacto = require('../models/contacto');

// Simulación de base de datos en memoria
let contactos = [];

class ContactoService {
  static crearContacto(nombre, apellidos, correo, fecha_nac, fotoUrl) {
    const contacto = new Contacto(nombre, apellidos, correo, fecha_nac, fotoUrl);
    contactos.push(contacto);
    return contacto;
  }

  static obtenerTodos() {
    return contactos;
  }

  static obtenerPorId(id) {
    return contactos.find(c => c.id === id);
  }

  static actualizarContacto(id, datos) {
    const index = contactos.findIndex(c => c.id === id);
    if (index !== -1) {
      contactos[index] = { ...contactos[index], ...datos };
      return contactos[index];
    }
    return null;
  }

  static eliminarContacto(id) {
    const index = contactos.findIndex(c => c.id === id);
    if (index !== -1) {
      return contactos.splice(index, 1)[0];
    }
    return null;
  }
}

module.exports = ContactoService;
