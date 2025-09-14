// backend/server.js - VERSÃO COM SISTEMA DE LOGIN

const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcrypt'); // Nova dependência para senhas

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] } });
const dbPath = path.join(__dirname, '..', 'database', 'logistica.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) return console.error('Erro ao conectar ao banco de dados:', err.message);
    
    console.log('Conectado ao banco de dados logistica.db.');
    
    // Habilita chaves estrangeiras para garantir integridade (não usaremos ainda, mas é boa prática)
    db.run("PRAGMA foreign_keys = ON");

    // Criação da Tabela de Demandas (sem alterações)
    db.run(`CREATE TABLE IF NOT EXISTS demandas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        maquina_id INTEGER NOT NULL,
        servico_texto TEXT NOT NULL,
        prioridade TEXT NOT NULL DEFAULT 'normal',
        status TEXT NOT NULL CHECK(status IN ('pendente', 'concluido', 'cancelado')),
        data_hora_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
        data_hora_conclusao DATETIME
    )`);

    // NOVA: Criação da Tabela de Usuários
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'user'))
    )`, (err) => {
        if (err) return console.error("Erro ao criar tabela de usuários:", err.message);
        
        // Após criar a tabela, verifica se o admin padrão existe. Se não, cria ele.
        createDefaultAdmin();
    });
});

// NOVA: Função para criar o admin padrão
const createDefaultAdmin = async () => {
    const defaultAdmin = {
        username: 'adm',
        password: '123', // Senha temporária, o usuário deve trocar depois
        role: 'admin'
    };

    db.get("SELECT * FROM usuarios WHERE username = ?", [defaultAdmin.username], async (err, row) => {
        if (err) return console.error("Erro ao verificar admin:", err.message);
        
        if (!row) { // Se não encontrou o usuário 'adm', cria ele
            try {
                const hashedPassword = await bcrypt.hash(defaultAdmin.password, 10); // Criptografa a senha
                db.run("INSERT INTO usuarios (username, password, role) VALUES (?, ?, ?)", 
                    [defaultAdmin.username, hashedPassword, defaultAdmin.role],
                    (err) => {
                        if (err) console.error("Erro ao criar admin padrão:", err.message);
                        else console.log(`Usuário admin padrão criado com sucesso! Usuário: ${defaultAdmin.username}, Senha: ${defaultAdmin.password}`);
                    }
                );
            } catch (hashError) {
                console.error("Erro ao criptografar a senha do admin:", hashError);
            }
        }
    });
};

// --- ROTA PRINCIPAL ---
// Redireciona a raiz do site para a página de login
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// --- ROTAS DA API ---

// NOVA: Rota de Login
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "Usuário e senha são obrigatórios." });
    }

    db.get("SELECT * FROM usuarios WHERE username = ?", [username], async (err, user) => {
        if (err) return res.status(500).json({ message: "Erro no servidor." });
        if (!user) return res.status(401).json({ message: "Usuário ou senha inválidos." });

        try {
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                // Login bem-sucedido
                // Em um sistema real, aqui geraríamos um token (JWT)
                // Por simplicidade, vamos apenas retornar os dados do usuário (sem a senha)
                res.json({
                    message: "Login bem-sucedido!",
                    user: {
                        id: user.id,
                        username: user.username,
                        role: user.role
                    }
                });
            } else {
                // Senha incorreta
                res.status(401).json({ message: "Usuário ou senha inválidos." });
            }
        } catch (compareError) {
            res.status(500).json({ message: "Erro ao verificar credenciais." });
        }
    });
});

// --- NOVAS ROTAS DE ADMINISTRAÇÃO DE USUÁRIOS ---

// Rota para listar todos os usuários (em um app real, isso seria protegido)
app.get('/usuarios', (req, res) => {
    db.all("SELECT id, username, role FROM usuarios", [], (err, rows) => {
        if (err) return res.status(500).json({ message: "Erro no servidor." });
        res.json(rows);
    });
});

// Rota para criar um novo usuário (em um app real, isso seria protegido)
app.post('/usuarios', async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios." });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = "INSERT INTO usuarios (username, password, role) VALUES (?, ?, ?)";
        db.run(sql, [username, hashedPassword, role], function (err) {
            if (err) {
                // Trata o erro de username duplicado
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({ message: "Este nome de usuário já existe." });
                }
                return res.status(500).json({ message: "Erro ao criar usuário." });
            }
            res.status(201).json({ id: this.lastID, username, role });
        });
    } catch (hashError) {
        res.status(500).json({ message: "Erro ao processar a senha." });
    }
});

// Rota para deletar um usuário (em um app real, isso seria protegido)
app.delete('/usuarios/:id', (req, res) => {
    const id = req.params.id;
    // Impede que o admin padrão (ID 1) seja deletado
    if (id == 1) { 
        return res.status(403).json({ message: "O administrador padrão não pode ser excluído." });
    }
    db.run("DELETE FROM usuarios WHERE id = ?", id, function (err) {
        if (err) return res.status(500).json({ message: "Erro ao deletar usuário." });
        if (this.changes === 0) return res.status(404).json({ message: "Usuário não encontrado." });
        res.json({ message: "Usuário deletado com sucesso." });
    });
});

// NOVO: Rota para um usuário alterar a própria senha
app.put('/usuarios/change-password', async (req, res) => {
    const { userId, currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
        return res.status(400).json({ message: "Todos os campos são obrigatórios." });
    }

    db.get("SELECT * FROM usuarios WHERE id = ?", [userId], async (err, user) => {
        if (err) return res.status(500).json({ message: "Erro no servidor." });
        if (!user) return res.status(404).json({ message: "Usuário não encontrado." });

        try {
            // 1. Verifica se a senha atual está correta
            const match = await bcrypt.compare(currentPassword, user.password);
            if (!match) {
                return res.status(401).json({ message: "A senha atual está incorreta." });
            }

            // 2. Criptografa a nova senha
            const hashedNewPassword = await bcrypt.hash(newPassword, 10);

            // 3. Atualiza a senha no banco de dados
            db.run("UPDATE usuarios SET password = ? WHERE id = ?", [hashedNewPassword, userId], function(err) {
                if (err) return res.status(500).json({ message: "Erro ao atualizar a senha." });
                res.json({ message: "Senha alterada com sucesso!" });
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao processar sua solicitação." });
        }
    });
});


// --- Rotas de Demandas (sem alterações, apenas movidas para baixo) ---

app.get('/demandas/pendentes', (req, res) => {
  const sql = `SELECT * FROM demandas WHERE status = 'pendente' ORDER BY CASE prioridade WHEN 'urgente' THEN 1 ELSE 2 END, data_hora_criacao ASC`;
  db.all(sql, [], (err, rows) => {
    if (err) res.status(500).json({ "error": err.message }); else res.json(rows);
  });
});

app.get('/demandas/concluidas', (req, res) => {
  const sql = "SELECT * FROM demandas WHERE status IN ('concluido', 'cancelado') ORDER BY data_hora_conclusao DESC";
  db.all(sql, [], (err, rows) => {
    if (err) res.status(500).json({ "error": err.message }); else res.json(rows);
  });
});

app.post('/demandas', (req, res) => {
  const { maquina_id, servico_texto, prioridade } = req.body;
  const sql = `INSERT INTO demandas (maquina_id, servico_texto, prioridade, status) VALUES (?, ?, ?, 'pendente')`;
  db.run(sql, [maquina_id, servico_texto, prioridade], function(err) {
    if (err) return res.status(500).json({ "error": err.message });
    const novaDemanda = { id: this.lastID, maquina_id, servico_texto, prioridade, status: 'pendente', data_hora_criacao: new Date().toISOString() };
    io.emit('nova_demanda', novaDemanda);
    res.status(201).json(novaDemanda);
  });
});

app.put('/demandas/:id/concluir', (req, res) => {
  const id = req.params.id;
  const sql = `UPDATE demandas SET status = 'concluido', data_hora_conclusao = CURRENT_TIMESTAMP WHERE id = ?`;
  db.run(sql, id, function(err) {
    if (err) return res.status(500).json({ "error": err.message });
    io.emit('demanda_concluida', { id: parseInt(id) });
    res.json({ message: "Demanda concluída com sucesso!" });
  });
});

app.delete('/demandas/:id/cancelar', (req, res) => {
    const id = req.params.id;
    const sql = `UPDATE demandas SET status = 'cancelado', data_hora_conclusao = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pendente'`;
    db.run(sql, id, function(err) {
        if (err) return res.status(500).json({ "error": err.message });
        if (this.changes === 0) return res.status(404).json({ message: "Demanda não encontrada ou já finalizada." });
        io.emit('demanda_cancelada', { id: parseInt(id) });
        res.json({ message: "Demanda cancelada com sucesso!" });
    });
});

// --- Configuração do Servidor ---
io.on('connection', (socket) => console.log('Um usuário se conectou:', socket.id));
const PORT = 3000;
server.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}.`));