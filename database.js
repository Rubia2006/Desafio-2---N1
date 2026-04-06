const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const criarBanco = async () => {

    const db = await open({
        filename: './database.db',
        driver: sqlite3.Database
    })

    await db.exec(`CREATE TABLE IF NOT EXISTS pacientes(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome_paciente  TEXT,
            entrada_paciente TEXT,
            idade  INTEGER,
            endereco   TEXT,
            telefone_emergencia TEXT,
            medicacoes  TEXT,
            anotacao_complementar  TEXT,
            evolucao   TEXT )
            `);
        console.log('Banco de dados criado com sucesso!!');

    const checagem = await db.get(`SELECT COUNT (*) AS total FROM pacientes`);

    if(checagem.total === 0) {
        await db.exec(`INSERT INTO pacientes
        (nome_paciente, entrada_paciente, idade, endereco, telefone_emergencia, medicacoes, anotacao_complementar, evolucao) VALUES
    (
     'João Carlos',
     '20/12/2019',
     '68 anos',
     'Rua Major João II',
     '11 991542398',
     'Losartana 50mg/dia',
     'O paciente sentiu um pouco de dor de cabeça no dia de hoje, estava desanimado e não quis alimentar-se',
     'João se levantou da cama e fez uma caminhada de 20 minutos'
    )
     `);

    }else{
    console.log(`Banco pronto com ${checagem.total} de pacientes cadastrados!`)
         }

    const todosPacientes = await db.all('SELECT * FROM pacientes');
    console.table(todosPacientes);

    const pacienteJoao = await db.all(`SELECT * FROM pacientes WHERE nome_paciente = 'João Carlos'`);
    console.table(pacienteJoao);

    const relatorioAtualizado = await db.all('SELECT * FROM pacientes');
    console.table(relatorioAtualizado);

return db; 

};

module.exports = { criarBanco }