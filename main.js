var activeTab = "type";
var textContent = "";
var codeEditor = null;
var dropzone = null;

// Elementos do DOM
var app = document.querySelector("#app");
var tabsContainer = document.querySelector(".tabs-container");
var contentArea = document.querySelector("#content-area");
var parseButton = document.querySelector("#parse-button");
var createButton = document.querySelector("#create-button");

// Função para abrir o template do contrato em nova guia
function openContractTemplate(ast) {
  // Salvar AST no localStorage com timestamp para evitar conflitos
  var storageKey = "contract_ast_" + Date.now();
  localStorage.setItem(storageKey, JSON.stringify(ast));

  // Abrir nova janela com o template
  var templateUrl = "contrato-template.html?data=" + storageKey;
  window.open(templateUrl, "_blank");
}

function init() {
  render();
  setupEventListeners();
}

function render() {
  // Tabs já estão no HTML, apenas atualizar classes
  var tabs = tabsContainer.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    if (tab.dataset.tab === activeTab) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });

  renderContent();
}

function renderContent() {
  contentArea.innerHTML = "";

  if (activeTab === "type") {
    renderEditor();
  } else {
    renderDropzone();
  }
}

function renderEditor() {
  var editorWrapper = document.createElement("div");
  editorWrapper.className = "editor-wrapper";
  contentArea.appendChild(editorWrapper);

  if (codeEditor) {
    codeEditor.dispose();
  }

  codeEditor = new CodeEditor(editorWrapper, {
    value: textContent,
    onChange: function (value) {
      textContent = value;
    },
  });
}

function renderDropzone() {
  var dropzoneContainer = document.createElement("div");
  dropzoneContainer.className = "dropzone-container";
  contentArea.appendChild(dropzoneContainer);

  if (dropzone) {
    dropzone.dispose();
  }

  dropzone = new Dropzone(dropzoneContainer, {
    onFileSelect: function (fileContent) {
      textContent = fileContent;
      activeTab = "type";
      render();
    },
  });
}

function setupEventListeners() {
  var tabs = tabsContainer.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activeTab = tab.dataset.tab;
      render();
    });
  });

  // Parse button
  parseButton.addEventListener("click", handleParse);

  // Create button
  if (createButton) {
    createButton.addEventListener("click", function () {
      window.open("contract-generator.html", "_blank");
    });
  }
}

function generatePDF(ast) {
  try {
    openContractTemplate(ast);
  } catch (error) {
    console.error("Erro ao abrir template:", error);
    window.alert("Erro ao abrir o template do contrato: " + error.message);
  }
}

function handleParse() {
  if (!contractParser) {
    window.alert(
      "Parser ainda não foi carregado. Aguarde o carregamento da gramática."
    );
    return;
  }

  if (!textContent || !textContent.trim()) {
    window.alert("Por favor, digite ou carregue um contrato para analisar.");
    return;
  }

  // Primeiro validar sintaxe (erros léxicos e gramaticais)
  var syntaxErrors = ParserWrapper.validateSyntax(textContent);

  if (syntaxErrors.length > 0) {
    // Montar mensagem de erro
    var errorMessages = syntaxErrors.map(function (err) {
      var lineInfo =
        err.line !== undefined && err.line !== null
          ? " (linha " + (err.line + 1) + ")"
          : "";
      return err.message + lineInfo;
    });

    var errorText = "Erros encontrados:\n\n" + errorMessages.join("\n");
    console.error(errorText);
    window.alert(errorText);
    return;
  }

  // Se não há erros de sintaxe, validar semântica
  try {
    var ast = ParserWrapper.parse(textContent);
    var semanticErrors = SemanticValidator.validate(ast);

    if (semanticErrors.length > 0) {
      var semanticErrorText =
        "Erros semânticos encontrados:\n\n" + semanticErrors.join("\n");
      console.error(semanticErrorText);
      window.alert(semanticErrorText);
    } else {
      console.log("AST válido:", ast);
      generatePDF(ast);
    }
  } catch (error) {
    // Capturar qualquer erro não esperado
    var errorLine =
      error.line !== undefined && error.line !== null
        ? " (linha " + (error.line + 1) + ")"
        : "";
    window.alert(
      "Erro ao analisar o contrato" + errorLine + ":\n\n" + error.message
    );
  }
}

// Aguardar o carregamento do DOM
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
