const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();

app.use(express.static(__dirname));

const port = 3000;

// Conexão com o banco de dados
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error("Erro ao abrir o banco:", err.message);
    else console.log("Conectado ao banco SQLite.");
});

// Criação da tabela
db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    task TEXT, 
    status TEXT
)`);




app.get('/', (req, res) => {
    db.all("SELECT * FROM tasks", [], (err, rows) => {

        if (err) return res.status(500).send(err.message);

       
        let html = `
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <title>Gerenciador de Tarefas</title>

    <style>
        body {
            background-color: #00cfd1;
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #003b46;
        }

        h1 {
            text-align: center;
            color: white;
            font-size: 42px;
            margin-bottom: 30px;
        }

        h2 {
            color: black;
        }

        .container {
            background: rgba(255,255,255,0.9);
            padding: 25px;
            border-radius: 15px;
            box-shadow: 0 0 15px rgba(0,0,0,0.2);
        }

        button {
            background-color: #008c9e;
            color: white;
            border: none;
            padding: 12px 20px;
            margin: 5px;
            border-radius: 10px;
            cursor: pointer;
            font-size: 16px;
            transition: 0.3s;
        }

        button:hover {
            background-color: #006b75;
            transform: scale(1.05);
        }

        ul {
            list-style: none;
            padding: 0;
        }

        li {
            background: #e0ffff;
            margin-bottom: 10px;
            padding: 12px;
            border-radius: 8px;
            font-size: 18px;
        }

        strong {
            color: #006b75;
        }

        hr {
            border: 1px solid #00a8b5;
        }
    </style>
</head>

<body>

    <h1>Gerenciador de Tarefas</h1>

    <div class="container">

        <a href="/insere-poucos">
            <button>Popular Poucos (5)</button>
        </a>

        <a href="/popula-muitos">
            <button>Popular Muitos (100)</button>
        </a>

        <hr>

        <h2>Itens no Banco:</h2>
`;

        if (rows.length === 0) {
            html += "<p>O banco está vazio.</p>";
        } else {
            html += "<ul>";
            rows.forEach(row => {
                html += `<li>[ID ${row.id}] ${row.task} - <strong>${row.status}</strong></li>`;
            });
            html += "</ul>";
        }

        res.send(html);
    });
});


app.get('/insere-poucos', (req, res) => {
    const stmt = db.prepare("INSERT INTO tasks (task, status) VALUES (?, ?)");

    for (let i = 1; i <= 5; i++) {
        stmt.run(`Tarefa Simples ${i}`, 'pendente');
    }

    stmt.finalize();

    res.send(`
        <html>
        <head>
            <title>Sucesso</title>

            <style>
                body{
                    background-color: #00cfd1;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    font-family: Arial, sans-serif;
                }

                .box{
                    background: white;
                    padding: 40px;
                    border-radius: 15px;
                    text-align: center;
                    box-shadow: 0 0 15px rgba(0,0,0,0.2);
                }

                h2{
                    color: #008c9e;
                }

                button{
                    background-color: #008c9e;
                    color: white;
                    border: none;
                    padding: 12px 20px;
                    border-radius: 10px;
                    cursor: pointer;
                    font-size: 16px;
                    transition: 0.3s;
                }

                button:hover{
                    background-color: #006b75;
                    transform: scale(1.05);
                }
            </style>
        </head>

        <body>

            <div class="box">
                <h2>5 tarefas inseridas com sucesso!</h2>

                <a href="/">
                    <button>Voltar para a página Principal</button>
                </a>
            </div>

        </body>
        </html>
    `);
});


app.get('/popula-muitos', (req, res) => {

    db.serialize(() => {

        db.run("BEGIN TRANSACTION");

        const stmt = db.prepare("INSERT INTO tasks (task, status) VALUES (?, ?)");

        for (let i = 1; i <= 100; i++) {
            stmt.run(`Tarefa Automática #${i}`, 'em andamento');
        }

        stmt.finalize();

        db.run("COMMIT", (err) => {

            if (err) {
                return res.status(500).send("Erro ao popular: " + err.message);
            }

            res.send(`
                <html>
                <head>
                    <title>Sucesso</title>

                    <style>
                        body{
                            background-color: #00cfd1;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            margin: 0;
                            font-family: Arial, sans-serif;
                        }

                        .box{
                            background: white;
                            padding: 40px;
                            border-radius: 15px;
                            text-align: center;
                            box-shadow: 0 0 15px rgba(0,0,0,0.2);
                        }

                        h2{
                            color: #008c9e;
                        }

                        button{
                            background-color: #008c9e;
                            color: white;
                            border: none;
                            padding: 12px 20px;
                            border-radius: 10px;
                            cursor: pointer;
                            font-size: 16px;
                            transition: 0.3s;
                        }

                        button:hover{
                            background-color: #006b75;
                            transform: scale(1.05);
                        }
                    </style>
                </head>

                <body>

                    <div class="box">
                        <h2>100 tarefas inseridas com sucesso!</h2>

                        <a href="/">
                            <button>Voltar para a página Principal</button>
                        </a>
                    </div>

                </body>
                </html>
            `);
        });
    });
});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});

