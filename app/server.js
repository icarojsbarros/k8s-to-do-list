const express = require('express');
const mongoose = require('mongoose');
const os = require('os'); // Para pegar informações do Sistema Operacional (Pod)

const app = express();
app.use(express.urlencoded({ extended: true })); // Para ler dados do formulário HTML

const PORT = process.env.PORT || 3000;
const DB_USER = process.env.DB_USER;
const DB_PASS = process.env.DB_PASS;
const DB_HOST = process.env.DB_HOST;
const DB_PORT = process.env.DB_PORT || '27017';
const DB_NAME = process.env.DB_NAME || 'to-do-db'; // Banco onde salvaremos as tarefas

// URL de conexão segura
// 1. Adicionamos 'directConnection=true' (ajuda em configs simples de K8s)
// 2. Adicionamos 'authSource=admin' (Obrigatório quando se usa root user do Mongo Docker)
const mongoUrl = `mongodb://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}?authSource=admin&directConnection=true`;

console.log(`Tentando conectar em: mongodb://${DB_USER}:******@${DB_HOST}:${DB_PORT}/${DB_NAME}?authSource=admin`);

// Definição do Modelo de Dados (Schema)
const Task = mongoose.model('Task', { name: String });

// Conexão com Retry (Boa prática para K8s - o banco pode demorar mais que o app para subir)
const connectWithRetry = () => {
  mongoose.connect(mongoUrl) // As options antigas (useNewUrlParser) não são mais necessárias no Mongoose 6+
    .then(() => console.log('✅ Conectado ao MongoDB com sucesso!'))
    .catch(err => {
      console.error('❌ Falha ao conectar no Mongo. Tentando novamente em 5s...');
      console.error('Erro detalhado:', err.message);
      setTimeout(connectWithRetry, 5000);
    });
};
connectWithRetry();

// --- ROTAS ---

// Rota Principal: Renderiza o HTML com as tarefas
app.get('/', async (req, res) => {
  try {
    const tasks = await Task.find();

    // Pegando dados do Pod para mostrar na tela (Prova de Load Balancing)
    const podName = os.hostname();
    const platform = os.platform();
    const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

    // HTML Renderizado no Server-Side (SSR simples)
    const html = `
    <!DOCTYPE html>
    <html lang="pt-br">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>K8s To-Do List</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f9; color: #333; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
        .container { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); width: 100%; max-width: 500px; }
        h1 { color: #2c3e50; text-align: center; margin-bottom: 0.5rem; }
        .badge { background-color: #3498db; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold; }
        .info-box { background: #ecf0f1; padding: 10px; border-radius: 8px; margin-bottom: 20px; font-size: 0.85rem; border-left: 4px solid #3498db; }
        ul { list-style: none; padding: 0; }
        li { background: #fff; border-bottom: 1px solid #eee; padding: 10px; display: flex; justify-content: space-between; align-items: center; }
        li:last-child { border-bottom: none; }
        form { display: flex; gap: 10px; margin-top: 20px; }
        input { flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 6px; outline: none; }
        button { background-color: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; transition: background 0.3s; }
        button:hover { background-color: #2ecc71; }
        .footer { text-align: center; margin-top: 20px; font-size: 0.7rem; color: #7f8c8d; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>✅ Minha to-do-list</h1>

        <div class="info-box">
          <p><strong>Infraestrutura Kubernetes:</strong></p>
          <p>📦 <strong>Pod ID:</strong> ${podName}</p>
          <p>💾 <strong>Uso de RAM:</strong> ${memoryUsage} MB</p>
          <p>⚙️ <strong>OS:</strong> ${platform}</p>
        </div>

        <ul>
          ${tasks.map(t => `<li>${t.name}</li>`).join('')}
          ${tasks.length === 0 ? '<li style="color: #999; justify-content: center;">Nenhuma tarefa ainda...</li>' : ''}
        </ul>

        <form action="/add" method="POST">
          <input type="text" name="name" placeholder="Nova tarefa..." required>
          <button type="submit">Adicionar</button>
        </form>

        <div class="footer">
          DevOps Portfolio Project • Node.js + MongoDB + K8s
        </div>
      </div>
    </body>
    </html>
    `;
    res.send(html);
  } catch (err) {
    res.status(500).send('Erro ao buscar tarefas: ' + err.message);
  }
});

// Rota para Adicionar Tarefa
app.post('/add', async (req, res) => {
  const newTask = new Task({ name: req.body.name });
  try {
    await newTask.save();
    res.redirect('/');
  } catch (err) {
    res.send('Erro ao salvar: ' + err.message);
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
