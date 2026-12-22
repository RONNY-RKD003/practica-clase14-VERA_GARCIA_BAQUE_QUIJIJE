const express = require('express');
const db = require('../db');

const router = express.Router();
const {
  verificarToken,
  permitirRoles
} = require('../middleware/auth');
const soloAdmin = [verificarToken, permitirRoles('admin')];

function validarProducto(cuerpo) {
  const nombre = typeof cuerpo?.nombre === 'string' ? cuerpo.nombre.trim() : '';
  const descripcion = typeof cuerpo?.descripcion === 'string' ? cuerpo.descripcion.trim() : '';
  const precio = Number(cuerpo?.precio);

  if (!nombre) {
    return { error: 'El nombre es obligatorio' };
  }
  if (!Number.isFinite(precio) || precio < 0) {
    return { error: 'El precio debe ser un número válido mayor o igual a 0' };
  }
  return { nombre, descripcion, precio };
}

// 1. Listar todos los productos (con paginación y búsqueda)
router.get('/', (req, res) => {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const limite = Math.min(parseInt(req.query.limite, 10) || 50, 100);
  const buscar = `%${req.query.buscar || ''}%`;
  const desde = (pagina - 1) * limite;

  const sql = `SELECT id, nombre, descripcion, precio FROM productos
               WHERE nombre LIKE ?
               ORDER BY id DESC
               LIMIT ? OFFSET ?`;

  db.all(sql, [buscar, limite, desde], (err, filas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al consultar los productos' });
    }
    res.json(filas);
  });
});

// 2. Obtener un producto por ID
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  db.get('SELECT id, nombre, descripcion, precio FROM productos WHERE id = ?', [id], (err, fila) => {
    if (err) {
      return res.status(500).json({ error: 'Error al consultar el producto' });
    }
    if (!fila) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(fila);
  });
});

// 3. Crear un nuevo producto
router.post('/', soloAdmin, (req, res) => {
  const validado = validarProducto(req.body);
  if (validado.error) {
    return res.status(400).json({ error: validado.error });
  }

  const { nombre, descripcion, precio } = validado;
  db.run(
    'INSERT INTO productos (nombre, descripcion, precio) VALUES (?, ?, ?)',
    [nombre, descripcion, precio],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear el producto' });
      }
      res.status(201).json({
        id: this.lastID,
        nombre,
        descripcion,
        precio
      });
    }
  );
});

// 4. Actualizar un producto existente
router.put('/:id', soloAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  const validado = validarProducto(req.body);
  if (validado.error) {
    return res.status(400).json({ error: validado.error });
  }

  const { nombre, descripcion, precio } = validado;
  db.run(
    'UPDATE productos SET nombre = ?, descripcion = ?, precio = ? WHERE id = ?',
    [nombre, descripcion, precio, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar el producto' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Producto no encontrado' });
      }
      res.json({
        id,
        nombre,
        descripcion,
        precio
      });
    }
  );
});

// 5. Eliminar un producto
router.delete('/:id', soloAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  db.run('DELETE FROM productos WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar el producto' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ mensaje: 'Producto eliminado', id });
  });
});


module.exports = router;