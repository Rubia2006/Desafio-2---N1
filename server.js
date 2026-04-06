const express = require('express');
const path = require('path'); // Importe o módulo 'path'
const { criarBanco } = require('./database');

const app = express();

app.use(express.json());

// Rota para servir o seu HTML (se você tiver um arquivo HTML principal)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html')); // Ou onde quer que seu HTML esteja
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.send(`
        <body>
        <h1> Aplicativo para a cuidadora de idosos </h1>
        <h2> Foi criado com o objetivo de facilitar a rotina da cuidadora, permitindo que ela tenha acesso a ficha de cada paciente </h2>
        <h3> Minha proposta foi desenvolvida com o intuito dela conseguir pesquisar pelo nome do  paciente para ter acesso aos dados, e também atualizar as informações do paciente, como idade, endereço, telefone de emergência e medicações </h3>
        </body>
        `);
})

function formatarDataBR(data) 
{
    return data.toLocaleDateString('pt-BR'); //  DD/MM/YYYY
}

//obter todos os pacientes
app.get("/pacientes", async (req, res) => {
    const db = await criarBanco()
    const listarPacientes  = await db.all(`SELECT * FROM pacientes`)
    res.json(listarPacientes)
})

//adicionar um novo paciente 
app.post("/pacientes", async (req, res) => {
    const {nome_paciente, entrada_paciente, idade, endereco, telefone_emergencia, medicacoes, anotacao_complementar, evolucao} = req.body
    const db = await criarBanco()
    await db.run(`INSERT INTO pacientes(nome_paciente, entrada_paciente, idade, endereco, telefone_emergencia, medicacoes, anotacao_complementar, evolucao) VALUES(?, ?, ?, ?, ?, ?, ?, ?)`, [nome_paciente, entrada_paciente, idade, endereco, telefone_emergencia, medicacoes, anotacao_complementar, evolucao])
    res.send(`Novo paciente registrado: ${nome_paciente} na data ${entrada_paciente}`)
})

//rota especifica por nome 
app.get("/pacientes/:nome", async  (req, res) => {
    const { nome } = req.params
    const db = await criarBanco()
    const pacienteEspecifico = await db.all(`SELECT * FROM pacientes WHERE LOWER(nome_paciente) = LOWER(?)`, [nome])
    if (pacienteEspecifico.length === 0) {
        return res.status(404).json({ mensagem: 'Paciente não encontrado' })
    }
    res.json(pacienteEspecifico)
})

//atualiza o nome do paciente que vem pela URL  (ex: /pacientes/JoãoCarlos)
app.put("/pacientes/:nome", async (req, res) => {
    const { nome } = req.params;
    const { idade, endereco, telefone_emergencia, medicacoes, } = req.body;
    const db = await criarBanco();
    await db.run(`
        UPDATE pacientes SET idade = ?, endereco = ?, telefone_emergencia = ?, medicacoes = ?
        WHERE nome_paciente = ?`, [idade, endereco, telefone_emergencia, medicacoes, nome])
    res.json({ mensagem: `Paciente ${nome} atualizado com sucesso` })
})

//registrar atendimento do paciente (busca)
app.get("/pacientes/:nome/atendimentos", async (req, res) => {
    const { nome } = req.params;
    const db = await criarBanco();
    const atendimentos = await db.all(`SELECT * FROM atendimentos WHERE nome_paciente = ?`, [nome]);
    res.json(atendimentos);
});

const dataHoje = formatarDataBR(new Date()); // Obtém a data atual no formato DD/MM/YYYY
app.post("/pacientes/:nome/atendimentos", async (req, res) => {
    const { nome } = req.params;
    const { evolucao } = req.body;
    const db = await criarBanco();
    await db.run(`INSERT INTO atendimentos(nome_paciente, data_atendimento, evolucao) VALUES(?, ?, ?)`, [nome, dataHoje, evolucao]);
    res.json({ mensagem: `Atendimento registrado para ${nome} na data ${dataHoje}` });
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});

