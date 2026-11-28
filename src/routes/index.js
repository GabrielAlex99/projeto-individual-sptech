/*
  Arquivo: src/routes/index.js
  Responsabilidade: rota principal da aplicação.
*/

const express = require("express");
const path = require("path");

/*
  Bloco de roteamento principal:
  - origem do dado: requisição HTTP GET para "/";
  - destino do dado: entrega do arquivo estático public/index.html para o navegador.
*/
const router = express.Router();

// Rota GET "/" para servir a página inicial.
router.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "../../public/index.html"));
});

// Exporta o módulo de rotas para ser registrado no app.js.
module.exports = router;
