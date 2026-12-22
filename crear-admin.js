// crear-admin.js (en la raíz del proyecto)
// Uso: node crear-admin.js correo@ejemplo.com
const db = require('./src/db');

const correo = typeof process.argv[2] === 'string' ? process.argv[2].trim().toLowerCase() : '';

if (!correo) {
  console.error('Uso: node crear-admin.js correo@ejemplo.com');
  db.close();
  process.exit(1);
}

const sql = "UPDATE usuarios SET rol = 'admin' WHERE correo = ?";
db.run(sql, [correo], function (error) {
  if (error) {
    console.error(error.message);
  } else {
    console.log(
      this.changes
        ? `Ahora ${correo} es admin`
        : 'Correo no encontrado'
    );
  }
  db.close();
});
