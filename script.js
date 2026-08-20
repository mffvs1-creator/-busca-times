// URL base da API (fornecida pela atividade)
const URL_BASE = "https://www.thesportsdb.com/api/v1/json/123/searchteams.php";

// Pegamos os elementos da página que vamos usar várias vezes
const campoTime = document.getElementById("campoTime");
const botaoBuscar = document.getElementById("botaoBuscar");
const mensagem = document.getElementById("mensagem");
const cartaoResultado = document.getElementById("cartaoResultado");

// Função principal: busca o time na API
// Usamos "async" porque vamos usar "await" dentro dela
async function buscarTime() {
  // 1) Pegamos o texto digitado pelo usuário, sem espaços nas pontas
  const nomeDigitado = campoTime.value.trim();

  // Se o usuário não digitou nada, avisamos e paramos aqui
  if (nomeDigitado === "") {
    mensagem.textContent = "Digite o nome de um time antes de buscar.";
    cartaoResultado.style.display = "none";
    return;
  }

  // 2) Enquanto a busca acontece, escondemos o resultado anterior
  //    e mostramos uma mensagem de "carregando"
  cartaoResultado.style.display = "none";
  mensagem.textContent = "Buscando...";

  try {
    // 3) Montamos a URL final juntando a URL base com o parâmetro "t"
    //    encodeURIComponent evita problemas com espaços/acentos no nome
    const url = `${URL_BASE}?t=${encodeURIComponent(nomeDigitado)}`;

    // 4) Fazemos a requisição e esperamos ("await") a resposta chegar
    const resposta = await fetch(url);

    // Se a resposta não for "ok" (ex: erro 404, 500...), avisamos o erro
    if (!resposta.ok) {
      throw new Error("Não foi possível acessar a API.");
    }

    // 5) Convertemos a resposta para um objeto JavaScript (JSON)
    const dados = await resposta.json();

    // 6) A API retorna um array chamado "teams".
    //    Se o time não existir, esse array vem como "null"
    if (!dados.teams) {
      mensagem.textContent = `Nenhum time encontrado com o nome "${nomeDigitado}".`;
      return;
    }

    // 7) Pegamos apenas o primeiro time encontrado
    const time = dados.teams[0];

    // 8) Mostramos os dados na tela
    exibirTime(time);
    mensagem.textContent = "";

  } catch (erro) {
    // Se algo der errado (sem internet, API fora do ar, etc.)
    console.error(erro);
    mensagem.textContent = "Ocorreu um erro ao buscar o time. Tente novamente.";
  }
}

// Função que pega os dados do time e coloca no cartão da página
function exibirTime(time) {
  // Atenção: a atividade pede o campo "strTeamBadge", mas a API mudou
  // e hoje devolve o escudo no campo "strBadge". Por segurança,
  // checamos os dois nomes (o que existir primeiro é usado).
  const urlEscudo = time.strTeamBadge || time.strBadge || "";
  const imgEscudo = document.getElementById("escudo");

  if (urlEscudo) {
    imgEscudo.src = urlEscudo;
    imgEscudo.style.display = "block";
  } else {
    // Se o time não tiver escudo cadastrado, escondemos a imagem
    // em vez de mostrar o ícone de "imagem quebrada"
    imgEscudo.style.display = "none";
  }

  document.getElementById("nomeTime").textContent = time.strTeam || "Nome não disponível";
  document.getElementById("estadio").textContent = time.strStadium || "Não informado";
  document.getElementById("cidade").textContent = time.strLocation || "Não informado";

  // A capacidade às vezes vem vazia, então tratamos esse caso
  document.getElementById("capacidade").textContent =
    time.intStadiumCapacity ? Number(time.intStadiumCapacity).toLocaleString("pt-BR") : "Não informado";

  // Agora que preenchemos tudo, mostramos o cartão
  cartaoResultado.style.display = "block";
}

// 9) "Ouvintes de evento": disparam a busca quando o usuário
//    clica no botão OU aperta Enter no campo de texto
botaoBuscar.addEventListener("click", buscarTime);

campoTime.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") {
    buscarTime();
  }
});
