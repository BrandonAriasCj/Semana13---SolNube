const { v4: uuidv4 } = require('uuid');

class Contacto {
  constructor(nombre, apellidos, correo, fecha_nac, fotoUrl) {
    this.id = uuidv4();
    this.nombre = nombre;
    this.apellidos = apellidos;
    this.correo = correo;
    this.fecha_nac = fecha_nac;
    this.foto = fotoUrl;
  }
}

module.exports = Contacto;
