/**
 * Gerador de Contratos DSL
 * Converte dados do formulário para o formato DSL de contratos
 */

var form = document.getElementById("contract-form");
var resultSection = document.getElementById("result-section");
var resultContent = document.getElementById("result-content");
var copyButton = document.getElementById("copy-button");
var downloadButton = document.getElementById("download-button");
var clearButton = document.getElementById("clear-button");

/**
 * Formata uma data do formato YYYY-MM-DD para YYYY-MM-DD (mantém formato)
 */
function formatDate(dateString) {
  if (!dateString) return "";
  return dateString;
}

/**
 * Formata um número para string, removendo zeros desnecessários
 */
function formatNumber(num) {
  if (num === null || num === undefined || num === "") return "";
  var numStr = String(num);
  // Se for número inteiro, retorna sem .0
  if (numStr.endsWith(".0")) {
    return numStr.slice(0, -2);
  }
  return numStr;
}

/**
 * Gera um atributo no formato DSL
 */
function generateAttribute(key, value) {
  if (!value || value === "") return "";

  // Se for string, adiciona aspas
  if (typeof value === "string") {
    return "    " + key + ' = "' + value + '";\n';
  }

  // Se for número
  if (typeof value === "number") {
    return "    " + key + " = " + formatNumber(value) + ";\n";
  }

  return "    " + key + " = " + value + ";\n";
}

/**
 * Gera uma seção de metadados
 */
function generateMetadados(data) {
  var output = "  // Metadados do contrato\n";
  output += "  clausula metadados {\n";

  if (data.numero) output += generateAttribute("numero", data.numero);
  if (data.data_inicio)
    output += generateAttribute("data_inicio", formatDate(data.data_inicio));
  if (data.data_termino)
    output += generateAttribute("data_termino", formatDate(data.data_termino));
  if (data.local) output += generateAttribute("local", data.local);
  if (data.vigencia_num && data.vigencia_unidade) {
    output +=
      "    vigencia = " +
      data.vigencia_num +
      " " +
      data.vigencia_unidade +
      ";\n";
  }

  output += "  }\n\n";
  return output;
}

/**
 * Gera uma seção de parte
 */
function generateParte(data, parteNum, parteNome) {
  var output = "  // Partes envolvidas no contrato\n";
  output += "  parte " + parteNome + " {\n";

  if (data.nome) output += generateAttribute("nome", data.nome);
  if (data.razao_social)
    output += generateAttribute("razao_social", data.razao_social);
  if (data.endereco) output += generateAttribute("endereco", data.endereco);
  if (data.cidade) output += generateAttribute("cidade", data.cidade);
  if (data.estado) output += generateAttribute("estado", data.estado);
  if (data.CEP) output += generateAttribute("CEP", data.CEP);
  if (data.CPF) output += generateAttribute("CPF", data.CPF);
  if (data.CNPJ) output += generateAttribute("CNPJ", data.CNPJ);
  if (data.telefone) output += generateAttribute("telefone", data.telefone);
  if (data.email) output += generateAttribute("email", data.email);

  output += "  }\n\n";
  return output;
}

/**
 * Gera uma seção de objeto
 */
function generateObjeto(data) {
  var output = "  // Objeto do contrato\n";
  output += "  objeto {\n";

  if (data.bem) output += generateAttribute("bem", data.bem);
  if (data.marca) output += generateAttribute("marca", data.marca);
  if (data.modelo) output += generateAttribute("modelo", data.modelo);
  if (data.descricao) output += generateAttribute("descricao", data.descricao);
  if (data.numero_serie)
    output += generateAttribute("numero_serie", data.numero_serie);
  if (data.valor !== null && data.valor !== undefined && data.valor !== "") {
    output += generateAttribute("valor", parseFloat(data.valor));
  }
  if (
    data.quantidade !== null &&
    data.quantidade !== undefined &&
    data.quantidade !== ""
  ) {
    output += generateAttribute("quantidade", parseInt(data.quantidade));
  }

  output += "  }\n\n";
  return output;
}

/**
 * Gera uma cláusula genérica
 */
function generateClausula(data, clausulaNome, comentario) {
  if (!data || Object.keys(data).length === 0) return "";

  // Verificar se há pelo menos um campo preenchido (ignorando _num e _unidade)
  var hasContent = false;
  for (var key in data) {
    if (
      !key.endsWith("_num") &&
      !key.endsWith("_unidade") &&
      data[key] !== null &&
      data[key] !== undefined &&
      data[key] !== ""
    ) {
      hasContent = true;
      break;
    }
  }

  // Verificar também campos compostos
  for (var key in data) {
    if (key.endsWith("_num") && data[key]) {
      hasContent = true;
      break;
    }
  }

  if (!hasContent) return "";

  var output = "";
  if (comentario) {
    output += "  // " + comentario + "\n";
  }
  output += "  clausula " + clausulaNome + " {\n";

  // Processar campos especiais primeiro (campos com unidades)
  var processedKeys = {};

  for (var key in data) {
    if (key.endsWith("_num") && data[key]) {
      var baseKey = key.replace("_num", "");
      var unitKey = baseKey + "_unidade";

      if (data[unitKey]) {
        output +=
          "    " + baseKey + " = " + data[key] + " " + data[unitKey] + ";\n";
        processedKeys[baseKey] = true;
        processedKeys[key] = true;
        processedKeys[unitKey] = true;
      }
    }
  }

  // Processar campos normais
  for (var key in data) {
    if (processedKeys[key]) continue;

    if (data[key] !== null && data[key] !== undefined && data[key] !== "") {
      // Pular campos _num e _unidade que não foram processados acima
      if (key.endsWith("_num") || key.endsWith("_unidade")) {
        continue;
      }

      // Processar números
      if (
        typeof data[key] === "number" ||
        (!isNaN(data[key]) && data[key] !== "")
      ) {
        var numValue = parseFloat(data[key]);
        if (!isNaN(numValue)) {
          output += generateAttribute(key, numValue);
        } else {
          output += generateAttribute(key, data[key]);
        }
      } else {
        output += generateAttribute(key, data[key]);
      }
    }
  }

  output += "  }\n\n";
  return output;
}

/**
 * Gera uma seção de assinatura
 */
function generateAssinatura(data, assinaturaNome) {
  if (!data || !data.nome) return "";

  var output = "";
  output += "  assinatura " + assinaturaNome + " {\n";

  if (data.nome) output += generateAttribute("nome", data.nome);
  if (data.data) output += generateAttribute("data", formatDate(data.data));
  if (data.hash) output += generateAttribute("hash", data.hash);

  output += "  }\n\n";
  return output;
}

/**
 * Coleta dados do formulário
 */
function collectFormData() {
  var formData = new FormData(form);
  var data = {};

  // Coletar todos os campos diretamente
  for (var pair of formData.entries()) {
    data[pair[0]] = pair[1];
  }

  // Processar campos específicos
  var contractData = {
    contractName: data.contractName || "compra_venda",

    metadados: {
      numero: data.numero || "",
      data_inicio: data.data_inicio || "",
      data_termino: data.data_termino || "",
      local: data.local || "",
      vigencia_num: data.vigencia_num || "",
      vigencia_unidade: data.vigencia_unidade || "",
    },

    parte1: {
      nome: data.parte1_nome || "",
      CPF: data.parte1_cpf || "",
      endereco: data.parte1_endereco || "",
      cidade: data.parte1_cidade || "",
      estado: data.parte1_estado || "",
      CEP: data.parte1_cep || "",
      telefone: data.parte1_telefone || "",
      email: data.parte1_email || "",
    },

    parte2: {
      nome: data.parte2_nome || "",
      razao_social: data.parte2_razao_social || "",
      CNPJ: data.parte2_cnpj || "",
      endereco: data.parte2_endereco || "",
      cidade: data.parte2_cidade || "",
      estado: data.parte2_estado || "",
      CEP: data.parte2_cep || "",
      telefone: data.parte2_telefone || "",
      email: data.parte2_email || "",
    },

    objeto: {
      bem: data.objeto_bem || "",
      marca: data.objeto_marca || "",
      modelo: data.objeto_modelo || "",
      descricao: data.objeto_descricao || "",
      numero_serie: data.objeto_numero_serie || "",
      valor: data.objeto_valor || "",
      quantidade: data.objeto_quantidade || "1",
    },

    pagamento: {
      forma_pagamento: data.pagamento_forma_pagamento || "",
      parcelas: data.pagamento_parcelas || "",
      valor_parcela: data.pagamento_valor_parcela || "",
      primeira_parcela: data.pagamento_primeira_parcela || "",
      juros: data.pagamento_juros || "",
      multa_atraso: data.pagamento_multa_atraso || "",
      desconto_pagamento_vista: data.pagamento_desconto_pagamento_vista || "",
      prazo_num: data.pagamento_prazo_num || "",
      prazo_unidade: data.pagamento_prazo_unidade || "",
    },

    entrega: {
      prazo_num: data.entrega_prazo_num || "",
      prazo_unidade: data.entrega_prazo_unidade || "",
      local_entrega: data.entrega_local_entrega || "",
      responsavel_entrega: data.entrega_responsavel_entrega || "",
      frete: data.entrega_frete || "",
      seguro: data.entrega_seguro || "",
      embalagem: data.entrega_embalagem || "",
      responsavel_danos: data.entrega_responsavel_danos || "",
    },

    garantia: {
      prazo_num: data.garantia_prazo_num || "",
      prazo_unidade: data.garantia_prazo_unidade || "",
      cobertura: data.garantia_cobertura || "",
      responsavel_garantia: data.garantia_responsavel_garantia || "",
      tipo: data.garantia_tipo || "",
      procedimento: data.garantia_procedimento || "",
    },

    devolucao: {
      prazo_devolucao_num: data.devolucao_prazo_devolucao_num || "",
      prazo_devolucao_unidade: data.devolucao_prazo_devolucao_unidade || "",
      condicoes: data.devolucao_condicoes || "",
      reembolso: data.devolucao_reembolso || "",
    },

    penalidade_atraso: {
      tipo: data.penalidade_atraso_tipo || "",
      percentual: data.penalidade_atraso_percentual || "",
      multa: data.penalidade_atraso_multa || "",
      juros_diarios: data.penalidade_atraso_juros_diarios || "",
      rescisao: data.penalidade_atraso_rescisao || "",
    },

    penalidade_rescisao: {
      tipo: data.penalidade_rescisao_tipo || "",
      percentual: data.penalidade_rescisao_percentual || "",
      indenizacao: data.penalidade_rescisao_indenizacao || "",
    },

    foro: {
      lei_aplicavel: data.foro_lei_aplicavel || "",
      foro_competente: data.foro_foro_competente || "",
      arbitragem: data.foro_arbitragem || "",
    },

    assinatura1: {
      nome: data.assinatura1_nome || "",
      data: data.assinatura1_data || "",
      hash: data.assinatura1_hash || "",
    },

    assinatura2: {
      nome: data.assinatura2_nome || "",
      data: data.assinatura2_data || "",
      hash: data.assinatura2_hash || "",
    },
  };

  return contractData;
}

/**
 * Gera o contrato DSL completo
 */
function generateContractDSL(data) {
  var output = "contrato " + data.contractName + " {\n\n";

  // Metadados
  output += generateMetadados(data.metadados);

  // Partes
  output += generateParte(data.parte1, 1, "comprador");
  output += generateParte(data.parte2, 2, "vendedor");

  // Objeto
  output += generateObjeto(data.objeto);

  // Cláusulas
  output += generateClausula(
    data.pagamento,
    "pagamento",
    "Condições de pagamento detalhadas"
  );
  output += generateClausula(
    data.entrega,
    "entrega",
    "Condições de entrega detalhadas"
  );
  output += generateClausula(
    data.garantia,
    "garantia",
    "Cláusulas do contrato"
  );
  output += generateClausula(data.devolucao, "devolucao", "");

  // Penalidades
  output += generateClausula(
    data.penalidade_atraso,
    "penalidade_atraso",
    "Penalidades"
  );
  output += generateClausula(
    data.penalidade_rescisao,
    "penalidade_rescisao",
    ""
  );

  // Foro
  output += generateClausula(data.foro, "foro", "Foro e legislação");

  // Assinaturas
  if (data.assinatura1 && data.assinatura1.nome) {
    output += "  // Assinaturas digitais\n";
    output += generateAssinatura(data.assinatura1, "comprador");
  }
  if (data.assinatura2 && data.assinatura2.nome) {
    output += generateAssinatura(data.assinatura2, "vendedor");
  }

  output += "}\n";

  return output;
}

/**
 * Manipula o submit do formulário
 */
form.addEventListener("submit", function (e) {
  e.preventDefault();

  var data = collectFormData();
  var dsl = generateContractDSL(data);

  resultContent.textContent = dsl;
  resultSection.style.display = "block";

  // Scroll para o resultado
  resultSection.scrollIntoView({ behavior: "smooth" });
});

/**
 * Copia o resultado para área de transferência
 */
copyButton.addEventListener("click", function () {
  var text = resultContent.textContent;
  navigator.clipboard
    .writeText(text)
    .then(function () {
      copyButton.textContent = "Copiado!";
      setTimeout(function () {
        copyButton.textContent = "Copiar para Área de Transferência";
      }, 2000);
    })
    .catch(function (err) {
      console.error("Erro ao copiar:", err);
      alert("Erro ao copiar texto. Tente selecionar manualmente.");
    });
});

/**
 * Faz download do arquivo
 */
downloadButton.addEventListener("click", function () {
  var text = resultContent.textContent;
  var blob = new Blob([text], { type: "text/plain" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "contrato.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

/**
 * Limpa o formulário
 */
clearButton.addEventListener("click", function () {
  if (confirm("Tem certeza que deseja limpar todos os campos?")) {
    form.reset();
    resultSection.style.display = "none";
  }
});
