"use strict";
const resultado = document.getElementById("resultado");
const historico = document.getElementById("historico");
let atual = "0";
let anterior = null;
let operador = null;
let aguardando = false;
const simbolos = { "+": "+", "-": "−", "*": "×", "/": "÷" };
function formatar(numero) {
  if (!Number.isFinite(numero)) return "Erro";
  const limpo = parseFloat(numero.toPrecision(12));
  return String(limpo).split(".").join(",");
}
function mostrar(textoHistorico) {
  resultado.textContent = atual.split(".").join(",");
  historico.textContent = textoHistorico || "";
}
function calcular(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b === 0 ? null : a / b;
  return b;
}
function limpar() {
  atual = "0";
  anterior = null;
  operador = null;
  aguardando = false;
  mostrar("");
}
function mostrarErro() {
  atual = "Erro";
  anterior = null;
  operador = null;
  aguardando = true;
  mostrar("Divisão por zero");
}
function textoOperacao() {
  return operador && anterior !== null ? formatar(anterior) + " " + simbolos[operador] : "";
}
function digitar(digito) {
  if (aguardando || atual.indexOf("Erro") === 0) {
    atual = digito;
    aguardando = false;
  } else if (atual === "0") {
    atual = digito;
  } else if (atual.replace("-", "").replace(".", "").length < 15) {
    atual += digito;
  }
  mostrar(textoOperacao());
}
function decimal() {
  if (aguardando || atual.indexOf("Erro") === 0) {
    atual = "0.";
    aguardando = false;
  } else if (atual.indexOf(".") === -1) {
    atual += ".";
  }
  mostrar(textoOperacao());
}
function aplicarOperador(novoOperador) {
  const valor = parseFloat(atual);
  if (atual.indexOf("Erro") === 0) return;
  if (operador && anterior !== null && !aguardando) {
    const total = calcular(anterior, operador, valor);
    if (total === null) {
      mostrarErro();
      return;
    }
    anterior = total;
    atual = String(parseFloat(total.toPrecision(12)));
  } else {
    anterior = valor;
  }
  operador = novoOperador;
  aguardando = true;
  mostrar(formatar(anterior) + " " + simbolos[operador]);
}
function igual() {
  if (!operador || anterior === null || atual.indexOf("Erro") === 0) return;
  const valor = parseFloat(atual);
  const total = calcular(anterior, operador, valor);
  if (total === null) {
    mostrarErro();
    return;
  }
  const texto = formatar(anterior) + " " + simbolos[operador] + " " + formatar(valor) + " =";
  atual = String(parseFloat(total.toPrecision(12)));
  anterior = null;
  operador = null;
  aguardando = true;
  mostrar(texto);
}
function apagar() {
  if (aguardando || atual.indexOf("Erro") === 0) return;
  atual = atual.length > 1 ? atual.slice(0, -1) : "0";
  if (atual === "-") atual = "0";
  mostrar(textoOperacao());
}
function porcentagem() {
  if (atual.indexOf("Erro") === 0) return;
  const valor = parseFloat(atual) / 100;
  atual = String(parseFloat(valor.toPrecision(12)));
  mostrar(textoOperacao());
}
document.querySelectorAll("[data-numero]").forEach(function (botao) {
  botao.addEventListener("click", function () { digitar(botao.dataset.numero); });
});
document.querySelectorAll("[data-operador]").forEach(function (botao) {
  botao.addEventListener("click", function () { aplicarOperador(botao.dataset.operador); });
});
document.querySelectorAll("[data-acao]").forEach(function (botao) {
  botao.addEventListener("click", function () {
    const acao = botao.dataset.acao;
    if (acao === "limpar") limpar();
    else if (acao === "apagar") apagar();
    else if (acao === "porcentagem") porcentagem();
    else if (acao === "decimal") decimal();
    else if (acao === "igual") igual();
  });
});
document.addEventListener("keydown", function (evento) {
  if (/^[0-9]$/.test(evento.key)) digitar(evento.key);
  else if (evento.key === "," || evento.key === ".") decimal();
  else if (["+", "-", "*", "/"].indexOf(evento.key) !== -1) aplicarOperador(evento.key);
  else if (evento.key === "Enter" || evento.key === "=") igual();
  else if (evento.key === "Backspace") apagar();
  else if (evento.key === "Escape") limpar();
  else if (evento.key === "%") porcentagem();
});
mostrar("");
