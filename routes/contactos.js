const express = require('express');
const multer = require('multer');
const ContactoService = require('../services/contactoService');
const S3Service = require('../services/s3Service');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Crear contacto
router.post('/', upload.single('foto'), async (req, res) => {
  try {
    const { nombre, apellidos, correo, fecha_nac } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'La foto es obligatoria' });
    }

    const fotoUrl = await S3Service.subirImagen(req.file);
    const contacto = ContactoService.crearContacto(nombre, apellidos, correo, fecha_nac, fotoUrl);
    
    res.status(201).json(contacto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener todos los contactos
router.get('/', (req, res) => {
  const contactos = ContactoService.obtenerTodos();
  res.json(contactos);
});

// Obtener contacto por ID
router.get('/:id', (req, res) => {
  const contacto = ContactoService.obtenerPorId(req.params.id);
  if (!contacto) {
    return res.status(404).json({ error: 'Contacto no encontrado' });
  }
  res.json(contacto);
});

// Actualizar contacto
router.put('/:id', upload.single('foto'), async (req, res) => {
  try {
    const { nombre, apellidos, correo, fecha_nac } = req.body;
    const datos = { nombre, apellidos, correo, fecha_nac };
    
    if (req.file) {
      const contacto = ContactoService.obtenerPorId(req.params.id);
      if (contacto && contacto.foto) {
        await S3Service.eliminarImagen(contacto.foto);
      }
      datos.foto = await S3Service.subirImagen(req.file);
    }
    
    const contactoActualizado = ContactoService.actualizarContacto(req.params.id, datos);
    if (!contactoActualizado) {
      return res.status(404).json({ error: 'Contacto no encontrado' });
    }
    
    res.json(contactoActualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar contacto
router.delete('/:id', async (req, res) => {
  try {
    const contacto = ContactoService.obtenerPorId(req.params.id);
    if (!contacto) {
      return res.status(404).json({ error: 'Contacto no encontrado' });
    }
    
    if (contacto.foto) {
      await S3Service.eliminarImagen(contacto.foto);
    }
    
    ContactoService.eliminarContacto(req.params.id);
    res.json({ mensaje: 'Contacto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
