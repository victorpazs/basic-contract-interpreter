function CodeEditor(container, options) {
  this.container = container;
  this.editor = null;
  this.value = options.value || "";
  this.onChangeCallback = options.onChange || null;
  this.model = null;

  this.init();
}

CodeEditor.prototype.init = function () {
  var self = this;

  // Configurar Monaco Editor
  if (typeof require !== "undefined") {
    require(["vs/editor/editor.main"], function () {
      self.createEditor();
    });
  } else {
    // Aguardar o loader.js carregar
    var checkMonaco = setInterval(function () {
      if (typeof monaco !== "undefined") {
        clearInterval(checkMonaco);
        self.createEditor();
      }
    }, 100);

    // Timeout de segurança
    setTimeout(function () {
      clearInterval(checkMonaco);
      if (typeof monaco !== "undefined") {
        self.createEditor();
      } else {
        console.error("Monaco Editor não foi carregado");
      }
    }, 5000);
  }
};

CodeEditor.prototype.createEditor = function () {
  this.container.innerHTML = "";
  this.container.className = "editor-wrapper";

  // Criar o editor Monaco
  this.editor = monaco.editor.create(this.container, {
    value: this.value,
    language: "plaintext",
    theme: "vs-dark",
    automaticLayout: true,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: "on",
    wrappingIndent: "indent",
    quickSuggestions: false,
    suggestOnTriggerCharacters: false,
    acceptSuggestionOnEnter: "off",
    tabCompletion: "off",
    wordBasedSuggestions: "off",
    fontSize: 14,
    lineNumbers: "on",
    renderLineHighlight: "all",
  });

  this.model = this.editor.getModel();

  // Listener para mudanças
  var self = this;
  this.editor.onDidChangeModelContent(function () {
    self.value = self.editor.getValue();
    if (self.onChangeCallback) {
      self.onChangeCallback(self.value);
    }
  });
};

CodeEditor.prototype.setValue = function (value) {
  if (this.editor && value !== this.editor.getValue()) {
    this.editor.setValue(value);
    this.value = value;
  }
};

CodeEditor.prototype.getValue = function () {
  return this.editor ? this.editor.getValue() : this.value;
};

CodeEditor.prototype.dispose = function () {
  if (this.editor) {
    this.editor.dispose();
    this.editor = null;
  }
  if (this.model) {
    this.model.dispose();
    this.model = null;
  }
  if (this.container) {
    this.container.innerHTML = "";
  }
};
