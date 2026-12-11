const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { DatabaseSync } = require("node:sqlite");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Nunca use uma chave fixa no código. Defina JWT_SECRET no ambiente;
// sem ela, uma chave temporária é gerada a cada execução (os tokens
// deixam de valer quando o servidor reinicia).
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
if (!process.env.JWT_SECRET) {
    console.warn("Aviso: JWT_SECRET não definido. Usando chave temporária para desenvolvimento local.");
}

const dataDirectory = path.join(__dirname, "data");
fs.mkdirSync(dataDirectory, { recursive: true });

const database = new DatabaseSync(path.join(dataDirectory, "app.db"));

database.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha_hash TEXT NOT NULL,
        criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS login_eventos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        acessado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    )
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public"), { index: false }));

function normalizarEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function autenticar(req, res, next) {
    const cabecalho = req.headers.authorization || "";
    const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : "";

    if (!token) {
        return res.status(401).json({ mensagem: "Token não informado." });
    }

    try {
        req.usuario = jwt.verify(token, SECRET);
        return next();
    } catch {
        return res.status(401).json({ mensagem: "Token inválido ou expirado." });
    }
}

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "conhecimento.html"));
});

app.get("/saude", (req, res) => {
    res.json({ status: "ok" });
});

app.post("/cadastro", async (req, res) => {
    const { nome, email, senha } = req.body || {};
    const nomeLimpo = typeof nome === "string" ? nome.trim() : "";
    const emailNormalizado = normalizarEmail(email);

    if (!nomeLimpo || !emailNormalizado || typeof senha !== "string" || !senha) {
        return res.status(400).json({ mensagem: "Preencha nome, email e senha." });
    }

    if (!emailValido(emailNormalizado)) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }

    if (senha.length < 6) {
        return res.status(400).json({ mensagem: "A senha deve ter pelo menos 6 caracteres." });
    }

    try {
        const senhaHash = await bcrypt.hash(senha, 10);

        database.prepare(`
            INSERT INTO usuarios (nome, email, senha_hash)
            VALUES (?, ?, ?)
        `).run(nomeLimpo, emailNormalizado, senhaHash);

        return res.status(201).json({ mensagem: "Cadastro realizado com sucesso!" });
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_UNIQUE" || String(error.message).includes("UNIQUE constraint failed")) {
            return res.status(409).json({ mensagem: "Este email já está cadastrado." });
        }

        console.error(error);
        return res.status(500).json({ mensagem: "Erro ao cadastrar usuário." });
    }
});

app.post("/login", async (req, res) => {
    const { email, senha } = req.body || {};
    const emailNormalizado = normalizarEmail(email);

    if (!emailNormalizado || typeof senha !== "string" || !senha) {
        return res.status(400).json({ mensagem: "Informe email e senha." });
    }

    const usuario = database.prepare(`
        SELECT id, nome, email, senha_hash
        FROM usuarios
        WHERE email = ?
    `).get(emailNormalizado);

    if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) {
        return res.status(401).json({ mensagem: "Email ou senha incorretos." });
    }

    database.prepare(`
        INSERT INTO login_eventos (usuario_id)
        VALUES (?)
    `).run(usuario.id);

    const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        SECRET,
        { expiresIn: "2h" }
    );

    return res.json({
        mensagem: "Login realizado com sucesso!",
        usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
        token
    });
});

app.get("/perfil", autenticar, (req, res) => {
    const usuario = database.prepare(`
        SELECT id, nome, email, criado_em
        FROM usuarios
        WHERE id = ?
    `).get(req.usuario.id);

    if (!usuario) {
        return res.status(404).json({ mensagem: "Usuário não encontrado." });
    }

    return res.json({ usuario });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
