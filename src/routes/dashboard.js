/*
  Arquivo: src/routes/dashboard.js
  Responsabilidade: endpoint da dashboard de métricas agregadas.
*/

const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const autenticacao = require("../middlewares/autenticacao");

/*
  Bloco de roteamento da dashboard:
  - origem: requisição GET disparada por public/js/dashboard.js;
  - destino: dashboardController, que consolida métricas SQL e retorna JSON para os KPIs/gráficos.
*/
const router = express.Router();

// Retorna métricas do questionário (somente usuário autenticado).
router.get("/metricas", autenticacao.validarSessao, dashboardController.buscarMetricas);

// Exporta as rotas da dashboard para montagem no app.js.
module.exports = router;
