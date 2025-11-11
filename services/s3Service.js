const s3 = require('../config/s3');
const { v4: uuidv4 } = require('uuid');

class S3Service {
  static async subirImagen(file) {
    const fileName = `${uuidv4()}-${file.originalname}`;
    
    const params = {
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `contactos/${fileName}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read'
    };

    try {
      const result = await s3.upload(params).promise();
      return result.Location;
    } catch (error) {
      throw new Error('Error al subir imagen a S3: ' + error.message);
    }
  }

  static async eliminarImagen(fotoUrl) {
    const key = fotoUrl.split('.com/')[1];
    
    const params = {
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key
    };

    try {
      await s3.deleteObject(params).promise();
    } catch (error) {
      console.error('Error al eliminar imagen:', error);
    }
  }
}

module.exports = S3Service;
