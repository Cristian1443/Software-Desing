### Taller de Adaptación: Documentación Técnica (Backend Node.js + MongoDB + Frontend React + Mapbox)

Este documento explica, con tu propio código como referencia, cómo se adaptó el proyecto base al dominio implementado: gestión de Clientes, Sedes y PQR con soporte de geolocalización (Mapbox) y almacenamiento de imágenes con GridFS.


## 1) Objetivo y dominio
- **Objetivo**: Adaptar el proyecto base full stack al dominio de gestión de clientes y sus sedes, y PQR con ubicación geográfica.
- **Dominio**:
  - `Cliente`: entidad principal con razón social, dirección, email y ubicación geográfica.
  - `Sede`: asociada a un cliente, con nombre, dirección, ubicación y opción de imagen.
  - `PQR`: peticiones/quejas/reclamos/sugerencias con ubicación geográfica del evento.


## 2) Tabla de cambios realizados

| # | Archivo/Ruta | Qué cambié/implementé | Por qué | Evidencia técnica |
|---|---|---|---|---|
| 1 | `backend/index.js` | Configuré Express, CORS, JSON, conexión a MongoDB, y monté rutas `clientes`, `sedes`, `pqrs`. | Orquestar el backend con las rutas del dominio. | Puerto `process.env.PORT || 3000`, rutas en `/api/*`. |
| 2 | `backend/models/Cliente.js` | Modelo `Cliente` con `razonSocial`, `direccion`, `email`, `ubicacion` (GeoJSON) e índice `2dsphere`. | Soporte geoespacial y validación de datos. | `clienteSchema.index({ ubicacion: '2dsphere' })`. |
| 3 | `backend/models/Sede.js` | Modelo `Sede` con referencia a `Cliente`, `ubicacion` tipo GeoJSON e índice `2dsphere`. | Asociar múltiples sedes por cliente y consultas geográficas. | `SedeSchema.index({ ubicacion: '2dsphere' })`. |
| 4 | `backend/models/PQR.js` | Modelo `PQR` con campos de negocio e `ubicacion` GeoJSON + índice `2dsphere`. | Registrar eventos geolocalizados y permitir consultas. | `pqrSchema.index({ ubicacion: '2dsphere' })`. |
| 5 | `backend/config/db.js` | Inicialicé GridFS y expuse `gfs`. | Servir/gestionar imágenes desde MongoDB. | `gfs = Grid(conn.db, mongoose.mongo); gfs.collection('uploads')`. |
| 6 | `backend/controllers/clienteController.js` | CRUD de clientes, parseo de `ubicacion` y lectura de imágenes desde GridFS. | Lógica de negocio del dominio cliente. | `JSON.parse(ubicacion)`, `gfs.createReadStream(...)`. |
| 7 | `backend/controllers/sedeController.js` | CRUD de sedes, asociación cliente-sede, imágenes con GridFS. | Mantener la relación Cliente→Sedes y evidencias. | `cliente.sedes.push(sedeGuardada._id)` y `gfs.createReadStream`. |
| 8 | `backend/controllers/pqrController.js` | CRUD y filtros por usuario/tipo, estadísticas agregadas. | Analítica básica y flujo de PQR. | `aggregate` para resumen y validación de estados. |
| 9 | `backend/routes/*` | Exposición de endpoints REST: `/api/clientes`, `/api/sedes`, `/api/pqrs`. | API consistente con el dominio. | Rutas en `clienteRoutes.js`, `sedeRoutes.js`, `pqrRoutes.js`. |
|10| `frontend/src/api/api.js` | Cliente Axios con `baseURL` `http://localhost:3000/api`. | Conectar el frontend al backend. | `axios.create({ baseURL: 'http://localhost:3000/api' })`. |
|11| `frontend/src/components/Mapa.jsx` | Mapa con Mapbox + Geocoder, selección de coordenadas, markers múltiples. | Capturar y visualizar ubicaciones. | `on('click'...)`, `geocoder.on('result'...)`, markers con popups. |
|12| `frontend/src/components/ClienteForm.jsx` | Formulario para crear clientes con captura de coordenadas. | Alinear UI con el modelo y geo. | Envío `FormData` con `ubicacion` GeoJSON. |
|13| `frontend/src/components/SedeForm.jsx` | Formulario para crear sedes asociadas a un cliente con imagen opcional. | Flujo multi-sede. | `FormData` + `imagen` y `ubicacion` GeoJSON. |
|14| `frontend/src/components/pqr/*` | Form y lista de PQR con ubicación y estados. | Gestión de PQR en el dominio. | `PQRForm.jsx` y `PQRList.jsx`. |
|15| `frontend/src/pages/*` | Páginas para crear cliente, agregar sede, ver mapa. | Navegación y visualización. | `CrearCliente.jsx`, `AgregarSede.jsx`, `VerMapa.jsx`. |


## 3) Evidencias técnicas (extractos de tu código)

- Conexión y rutas de backend (`backend/index.js`):
```1:12:backend/index.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const clienteRoutes = require('./routes/clienteRoutes');
const sedeRoutes = require('./routes/sedeRoutes');
const pqrRoutes = require('./routes/pqrRoutes');
```

```30:39:backend/index.js
app.use('/api/clientes', clienteRoutes);
app.use('/api/sedes', sedeRoutes);
app.use('/api/pqrs', pqrRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
```

- Modelo `Cliente` con índice geoespacial (`backend/models/Cliente.js`):
```1:20:backend/models/Cliente.js
const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema({
  razonSocial: { type: String, required: true },
  direccion: { type: String, required: true },
  email: { type: String, required: true, unique: true, match: [/.+\@.+\..+/, 'correo válido'] },
  ubicacion: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }
  },
  imagenId: { type: mongoose.Schema.Types.ObjectId, ref: 'uploads.files' },
  sedes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sede' }]
});
```

```53:57:backend/models/Cliente.js
clienteSchema.index({ ubicacion: '2dsphere' });
module.exports = mongoose.model('Cliente', clienteSchema);
```

- Controlador Cliente: parseo de `ubicacion` y GridFS (`backend/controllers/clienteController.js`):
```14:29:backend/controllers/clienteController.js
exports.crearCliente = async (req, res) => {
  const { razonSocial, direccion, ubicacion, email } = req.body;
  const nuevoCliente = {
    razonSocial,
    direccion,
    email,
    ubicacion: JSON.parse(ubicacion)
  };
  if (req.file && req.file.id) {
    nuevoCliente.imagenId = req.file.id;
  }
  const clienteCreado = await Cliente.create(nuevoCliente);
  res.status(201).json(clienteCreado);
};
```

```134:151:backend/controllers/clienteController.js
exports.obtenerImagenCliente = async (req, res) => {
  const { id } = req.params;
  const objectId = new mongoose.Types.ObjectId(id);
  const file = await gfs.files.findOne({ _id: objectId });
  if (!file) return res.status(404).json({ mensaje: 'Imagen no encontrada' });
  const readStream = gfs.createReadStream(file.filename);
  readStream.pipe(res);
};
```

- Controlador Sede: asociación con `Cliente` y GridFS (`backend/controllers/sedeController.js`):
```21:43:backend/controllers/sedeController.js
const nuevaSede = new Sede({
  cliente: clienteId,
  nombre,
  direccion,
  ubicacion: JSON.parse(ubicacion),
  imagenId,
});
const sedeGuardada = await nuevaSede.save();
cliente.sedes.push(sedeGuardada._id);
await cliente.save();
```

- PQR: validaciones, CRUD y estadísticas (`backend/controllers/pqrController.js`):
```174:206:backend/controllers/pqrController.js
exports.obtenerEstadisticasPQR = async (req, res) => {
  const estadisticas = await PQR.aggregate([
    { $group: { _id: null,
      total: { $sum: 1 },
      pendientes: { $sum: { $cond: [{ $eq: ["$estado", "pendiente"] }, 1, 0] } },
      en_proceso: { $sum: { $cond: [{ $eq: ["$estado", "en_proceso"] }, 1, 0] } },
      resueltos: { $sum: { $cond: [{ $eq: ["$estado", "resuelto"] }, 1, 0] } },
      peticiones: { $sum: { $cond: [{ $eq: ["$tipo", "peticion"] }, 1, 0] } },
      quejas: { $sum: { $cond: [{ $eq: ["$tipo", "queja"] }, 1, 0] } },
      reclamos: { $sum: { $cond: [{ $eq: ["$tipo", "reclamo"] }, 1, 0] } },
      sugerencias: { $sum: { $cond: [{ $eq: ["$tipo", "sugerencia"] }, 1, 0] } }
    }}
  ]);
  const stats = estadisticas.length > 0 ? estadisticas[0] : { total: 0, pendientes: 0, en_proceso: 0, resueltos: 0, peticiones: 0, quejas: 0, reclamos: 0, sugerencias: 0 };
  delete stats._id;
  res.status(200).json(stats);
};
```

- Rutas expuestas (`backend/routes/*.js`):
```1:12:backend/routes/clienteRoutes.js
router.post('/', clienteController.crearCliente);
router.get('/', clienteController.obtenerClientes);
router.get('/:id', clienteController.obtenerClientePorId);
router.get('/imagen/:id', clienteController.obtenerImagenCliente);
router.put('/:id', upload.single('imagen'), clienteController.actualizarCliente);
router.delete('/:id', clienteController.eliminarCliente);
```

```6:20:backend/routes/sedeRoutes.js
router.post('/', upload.single('imagen'), sedeController.crearSede);
router.get('/:id', sedeController.obtenerSedePorId);
router.get('/imagen/:id', sedeController.obtenerImagenSede);
router.put('/:id', upload.single('imagen'), sedeController.actualizarSede);
router.delete('/:id', sedeController.eliminarSede);
```

```5:27:backend/routes/pqrRoutes.js
router.post('/', pqrController.crearPQR);
router.get('/', pqrController.obtenerPQRs);
router.get('/:id', pqrController.obtenerPQRPorId);
router.get('/usuario/:id_usuario', pqrController.obtenerPQRsPorUsuario);
router.get('/tipo/:tipo', pqrController.obtenerPQRsPorTipo);
router.get('/estadisticas/resumen', pqrController.obtenerEstadisticasPQR);
router.put('/:id/estado', pqrController.actualizarEstadoPQR);
router.delete('/:id', pqrController.eliminarPQR);
```

- Cliente Axios del frontend (`frontend/src/api/api.js`):
```1:7:frontend/src/api/api.js
import axios from 'axios';
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});
export default api;
```

- Componente `Mapa` con selección y visualización (`frontend/src/components/Mapa.jsx`):
```7:16:frontend/src/components/Mapa.jsx
mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN;
// Props: coordenadas, onCoordenadasChange, ubicaciones, iconos, nombres, viewport, setViewport
```

```71:87:frontend/src/components/Mapa.jsx
geocoder.on('result', (e) => {
  const coords = e.result.geometry.coordinates;
  if (onCoordenadasChange) onCoordenadasChange({ lng: coords[0], lat: coords[1] });
  updateSingleMarker(coords);
});
mapRef.current.on('click', (e) => {
  const coords = [e.lngLat.lng, e.lngLat.lat];
  if (onCoordenadasChange) onCoordenadasChange({ lng: coords[0], lat: coords[1] });
  updateSingleMarker(coords);
});
```

- Formularios que envían GeoJSON al backend:
```31:47:frontend/src/components/ClienteForm.jsx
const coords = { type: 'Point', coordinates: [parseFloat(longitudManual), parseFloat(latitudManual)] };
formData.append('ubicacion', JSON.stringify(coords));
const response = await axios.post('/clientes', formData);
```

```56:76:frontend/src/components/SedeForm.jsx
const coords = { type: 'Point', coordinates: [parseFloat(longitudManual), parseFloat(latitudManual)] };
const data = new FormData();
// ... otros campos ...
data.append('ubicacion', JSON.stringify(coords));
await api.post('/sedes', data);
```

```58:69:frontend/src/components/pqr/PQRForm.jsx
const pqrData = {
  id_solicitud: parseInt(formData.id_solicitud),
  id_usuario: parseInt(formData.id_usuario),
  id_profesional: parseInt(formData.id_profesional),
  tipo: formData.tipo,
  descripcion: formData.descripcion.trim(),
  ubicacion: JSON.stringify(coords)
};
await axios.post('/pqrs', pqrData);
```

- Página de visualización en mapa (`frontend/src/pages/VerMapa.jsx`):
```53:66:frontend/src/pages/VerMapa.jsx
if (cliente.ubicacion?.coordinates) {
  ubicacionesTemp.push(cliente.ubicacion);
  iconosTemp.push('🏢');
  nombresTemp.push(cliente.razonSocial);
  setViewport({ latitude: cliente.ubicacion.coordinates[1], longitude: cliente.ubicacion.coordinates[0], zoom: 13 });
}
```


## 4) Justificación técnica de decisiones
- **GeoJSON + índice 2dsphere**: permite almacenar puntos `[lng, lat]` y realizar consultas geoespaciales eficientes.
- **Separación por capas**: modelos, controladores y rutas separadas facilitan el mantenimiento y pruebas.
- **GridFS para imágenes**: evita almacenar binarios grandes en documentos y permite streaming eficiente.
- **Frontend controlado**: formularios React con estado para asegurar que el usuario captura coordenadas y valida campos.
- **Mapbox + Geocoder**: mejora UX para seleccionar direcciones y ver múltiples ubicaciones (cliente + sedes).


## 5) Variables de entorno y configuración
- Backend:
  - `MONGO_URI`: cadena de conexión a MongoDB Atlas o local.
  - `PORT`: puerto del backend (por defecto, 3000 en tu código).
- Frontend:
  - `REACT_APP_MAPBOX_TOKEN`: token de Mapbox requerido.
  - Nota: El `baseURL` de Axios está en código (`http://localhost:3000/api`). Se puede mover a `.env` como mejora.


## 6) Pruebas funcionales sugeridas (colección HTTP)
- Crear Cliente:
```
POST http://localhost:3000/api/clientes
Content-Type: application/json

{
  "razonSocial": "Cliente Demo",
  "direccion": "Calle 123",
  "email": "demo@acme.com",
  "ubicacion": { "type": "Point", "coordinates": [-74.0817, 4.6097] }
}
```
- Crear Sede:
```
POST http://localhost:3000/api/sedes
Content-Type: multipart/form-data
// campos: clienteId, nombre, direccion, ubicacion (JSON), imagen (opcional)
```
- Crear PQR:
```
POST http://localhost:3000/api/pqrs
Content-Type: application/json

{
  "id_solicitud": 1001,
  "id_usuario": 1,
  "id_profesional": 9,
  "tipo": "peticion",
  "descripcion": "Solicitud de información",
  "ubicacion": { "type": "Point", "coordinates": [-74.1, 4.7] }
}
```


## 7) Dificultades y cómo se resolvieron
- Serialización de `ubicacion` desde el frontend: se envía como `JSON.stringify(coords)` y en el backend se hace `JSON.parse(ubicacion)`.
- Coordinadas en orden correcto `[lng, lat]`: se controló en los formularios y en el mapa.
- Gestión de imágenes: se configuró `GridFS` y endpoints para servir mediante streams.
- CORS/puertos: el frontend consume `http://localhost:3000/api`; asegurar que el backend corre en ese puerto.


## 8) Mejoras futuras
- Centralizar variables en `.env` (mover `baseURL` de Axios a `REACT_APP_API_URL`).
- Evitar doble llamada a `mongoose.connect` en `backend/index.js` (está duplicada); dejar una sola y mover opciones allí.
- Añadir validaciones adicionales (tamaños/formatos) en `middleware/upload`.
- Endpoints de búsqueda geoespacial (ej. `/clientes/cerca?lng=...&lat=...&maxDistance=...`).


## 9) Sustentación (guía breve)
- Explica el porqué de GeoJSON + `2dsphere` y cómo el frontend asegura el orden `[lng, lat]`.
- Demuestra: crear un cliente desde `ClienteForm`, una sede desde `SedeForm` y visualizarlos en `VerMapa`.
- Muestra un PQR creado con ubicación y la lista con estados/estadísticas.
- Señala la lectura de imágenes por GridFS si tienes cargas realizadas.
