const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const database = new DatabaseSync(path.join(__dirname, "..", "data", "app.db"), { readOnly: true });
const usuarios = database.prepare(`
    SELECT id, nome, email, criado_em
    FROM usuarios
    ORDER BY id
`).all();

if (usuarios.length === 0) {
    console.log("Nenhum usuário cadastrado.");
} else {
    console.table(usuarios);
}

database.close();