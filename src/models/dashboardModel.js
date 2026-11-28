/*
  Arquivo: src/models/dashboardModel.js
  Responsabilidade: consultas SQL agregadas para a dashboard.
*/

const database = require("../database/config");

// Origem/destino: alimenta gráfico de rosca e lista textual de correntes na dashboard.
function buscarRespostasPorCorrente() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarRespostasPorCorrente()");

    // Query que conta respostas por corrente filosófica considerando todas as perguntas ativas.
    const instrucaoSql = `
        SELECT
            a.corrente_filosofica AS correnteFilosofica,
            COUNT(r.id) AS totalRespostas
        FROM resposta_filosofica r
        INNER JOIN alternativa_filosofica a ON a.id = r.fk_alternativa
        INNER JOIN pergunta_filosofica p ON p.id = r.fk_pergunta
        WHERE p.ativo = 1
        GROUP BY a.corrente_filosofica
        ORDER BY totalRespostas DESC, a.corrente_filosofica ASC;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Origem/destino: alimenta KPI de total de respostas no topo da dashboard.
function buscarTotalRespostasAtivas() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarTotalRespostasAtivas()");

    // Query de banco para contar todas as respostas vinculadas às perguntas ativas.
    const instrucaoSql = `
        SELECT COUNT(r.id) AS totalRespostas
        FROM resposta_filosofica r
        INNER JOIN pergunta_filosofica p ON p.id = r.fk_pergunta
        WHERE p.ativo = 1;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Origem/destino: alimenta KPI de participantes únicos (usuários com ao menos uma resposta ativa).
function buscarTotalParticipantesAtivos() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarTotalParticipantesAtivos()");

    // Query de banco para contar usuários distintos com ao menos uma resposta em perguntas ativas.
    const instrucaoSql = `
        SELECT COUNT(DISTINCT r.fk_usuario) AS totalParticipantes
        FROM resposta_filosofica r
        INNER JOIN pergunta_filosofica p ON p.id = r.fk_pergunta
        WHERE p.ativo = 1;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Origem/destino: métrica mantida por compatibilidade de payload (totalConcluintes).
function buscarTotalParticipantesConcluintes() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarTotalParticipantesConcluintes()");

    // Query de banco para contar participantes que responderam todas as perguntas ativas.
    const instrucaoSql = `
        SELECT COUNT(*) AS totalConcluintes
        FROM (
            SELECT
                r.fk_usuario
            FROM resposta_filosofica r
            INNER JOIN pergunta_filosofica p ON p.id = r.fk_pergunta
            WHERE p.ativo = 1
            GROUP BY r.fk_usuario
            HAVING COUNT(DISTINCT r.fk_pergunta) = (
                SELECT COUNT(*)
                FROM pergunta_filosofica
                WHERE ativo = 1
            )
               AND (
                SELECT COUNT(*)
                FROM pergunta_filosofica
                WHERE ativo = 1
               ) > 0
        ) AS participantesConcluintes;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Origem/destino: base para lista textual P1..Pn e eixo do gráfico por pergunta.
function buscarProgressoRespostasPorPerguntaAtiva() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarProgressoRespostasPorPerguntaAtiva()");

    // Query de banco para mostrar progresso de respostas por pergunta ativa, incluindo perguntas sem respostas.
    const instrucaoSql = `
        SELECT
            p.id AS idPergunta,
            p.enunciado,
            p.ordem_exibicao AS ordemExibicao,
            COUNT(r.id) AS totalRespostas
        FROM pergunta_filosofica p
        LEFT JOIN resposta_filosofica r ON r.fk_pergunta = p.id
        WHERE p.ativo = 1
        GROUP BY p.id, p.enunciado, p.ordem_exibicao
        ORDER BY p.ordem_exibicao ASC, p.id ASC;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Origem/destino: base do gráfico de barras empilhadas (corrente x pergunta).
function buscarDistribuicaoCorrentesPorPerguntaAtiva() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarDistribuicaoCorrentesPorPerguntaAtiva()");

    // Query de banco para contar escolhas por pergunta ativa e por corrente filosófica (matriz fixa com 4 correntes).
    const instrucaoSql = `
        SELECT
            p.id AS idPergunta,
            p.ordem_exibicao AS ordemExibicao,
            c.correnteFilosofica,
            COALESCE(SUM(CASE WHEN a.corrente_filosofica = c.correnteFilosofica THEN 1 ELSE 0 END), 0) AS totalRespostas
        FROM pergunta_filosofica p
        CROSS JOIN (
            SELECT 'Estoicismo' AS correnteFilosofica
            UNION ALL SELECT 'Existencialismo'
            UNION ALL SELECT 'Utilitarismo'
            UNION ALL SELECT 'Racionalismo'
        ) c
        LEFT JOIN resposta_filosofica r ON r.fk_pergunta = p.id
        LEFT JOIN alternativa_filosofica a ON a.id = r.fk_alternativa
        WHERE p.ativo = 1
        GROUP BY p.id, p.ordem_exibicao, c.correnteFilosofica
        ORDER BY p.ordem_exibicao ASC, p.id ASC, c.correnteFilosofica ASC;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Origem/destino: alimenta KPI de reflexões registradas no Diário.
function buscarTotalReflexoesDiario() {
    console.log("ACESSEI O DASHBOARD MODEL \n\n function buscarTotalReflexoesDiario()");

    // Query de banco para contar registros existentes no diário.
    const instrucaoSql = `
        SELECT COUNT(*) AS totalReflexoesDiario
        FROM diario;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarRespostasPorCorrente,
    buscarTotalRespostasAtivas,
    buscarTotalParticipantesAtivos,
    buscarTotalParticipantesConcluintes,
    buscarProgressoRespostasPorPerguntaAtiva,
    buscarDistribuicaoCorrentesPorPerguntaAtiva,
    buscarTotalReflexoesDiario
};
