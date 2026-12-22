const bcrypt = require('bcryptjs');
const app = require('./app');
const db = require('./src/db');

const PORT = process.env.PORT || 3000;

async function crearAdminInicial() {
  const { ADMIN_CORREO, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_CORREO || !ADMIN_PASSWORD) return;
  await db.listo;
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  db.run(
    `INSERT OR IGNORE INTO usuarios (nombre, correo, password, rol)
     VALUES ('Administrador', ?, ?, 'admin')`,
    [ADMIN_CORREO, hash]
  );
}

crearAdminInicial();

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
