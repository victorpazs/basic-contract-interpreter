function Dropzone(container, options) {
  this.container = container;
  this.isDragging = false;
  this.uploadedFile = null;
  this.onFileSelectCallback = options.onFileSelect || null;

  this.init();
}

Dropzone.prototype.init = function () {
  this.render();
  this.attachEventListeners();
};

Dropzone.prototype.render = function () {
  this.container.innerHTML = "";
  this.container.className = "dropzone";

  if (this.uploadedFile) {
    this.renderFileInfo();
  } else {
    this.renderDropzoneContent();
  }
};

Dropzone.prototype.renderDropzoneContent = function () {
  var content = document.createElement("div");
  content.className = "dropzone-content";

  var uploadIcon = document.createElement("div");
  uploadIcon.style.display = "flex";
  uploadIcon.style.alignItems = "center";
  uploadIcon.style.justifyContent = "center";
  uploadIcon.innerHTML =
    '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: rgba(255, 255, 255, 0.7);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>';

  var text = document.createElement("p");
  text.className = "dropzone-text";
  text.textContent = "Arraste e solte um arquivo aqui";

  var subtext = document.createElement("p");
  subtext.className = "dropzone-subtext";
  subtext.textContent = "ou";

  var label = document.createElement("label");
  label.className = "upload-button";
  label.textContent = "Selecione um arquivo";

  var input = document.createElement("input");
  input.type = "file";
  input.className = "file-input";
  input.accept = ".txt,text/plain,text/*";

  var self = this;
  input.addEventListener("change", function (e) {
    self.handleFileInput(e);
  });

  label.appendChild(input);
  content.appendChild(uploadIcon);
  content.appendChild(text);
  content.appendChild(subtext);
  content.appendChild(label);
  this.container.appendChild(content);
};

Dropzone.prototype.renderFileInfo = function () {
  var fileInfo = document.createElement("div");
  fileInfo.className = "file-info";

  var fileNameWrapper = document.createElement("div");
  fileNameWrapper.className = "file-name-wrapper";

  var fileIcon = document.createElement("div");
  fileIcon.style.display = "flex";
  fileIcon.style.alignItems = "center";
  fileIcon.innerHTML =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: rgba(255, 255, 255, 0.9);"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>';

  var fileName = document.createElement("p");
  fileName.className = "file-name";
  fileName.textContent = this.uploadedFile.name;

  fileNameWrapper.appendChild(fileIcon);
  fileNameWrapper.appendChild(fileName);

  var fileSize = document.createElement("p");
  fileSize.className = "file-size";
  fileSize.textContent = (this.uploadedFile.size / 1024).toFixed(2) + " KB";

  var removeButton = document.createElement("button");
  removeButton.className = "remove-file";
  removeButton.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg><span style="margin-left: 0.5rem;">Remover arquivo</span>';

  var self = this;
  removeButton.addEventListener("click", function () {
    self.removeFile();
  });

  fileInfo.appendChild(fileNameWrapper);
  fileInfo.appendChild(fileSize);
  fileInfo.appendChild(removeButton);
  this.container.appendChild(fileInfo);
};

Dropzone.prototype.attachEventListeners = function () {
  var self = this;
  this.container.addEventListener("dragover", function (e) {
    self.handleDragOver(e);
  });
  this.container.addEventListener("dragleave", function (e) {
    self.handleDragLeave(e);
  });
  this.container.addEventListener("drop", function (e) {
    self.handleDrop(e);
  });
};

Dropzone.prototype.handleDragOver = function (event) {
  event.preventDefault();
  this.isDragging = true;
  this.container.classList.add("dragging");
};

Dropzone.prototype.handleDragLeave = function (event) {
  event.preventDefault();
  this.isDragging = false;
  this.container.classList.remove("dragging");
};

Dropzone.prototype.handleDrop = function (event) {
  event.preventDefault();
  this.isDragging = false;
  this.container.classList.remove("dragging");

  var files = event.dataTransfer ? event.dataTransfer.files : null;
  if (files && files.length > 0) {
    this.processFile(files[0]);
  }
};

Dropzone.prototype.handleFileInput = function (event) {
  var target = event.target;
  if (target.files && target.files.length > 0) {
    this.processFile(target.files[0]);
  }
};

Dropzone.prototype.processFile = function (file) {
  var textFileTypes = ["text/plain", "text/txt", "application/txt"];
  var isTextFile =
    textFileTypes.indexOf(file.type) !== -1 ||
    file.name.endsWith(".txt") ||
    file.type.startsWith("text/");

  if (!isTextFile) {
    alert("Por favor, selecione apenas arquivos de texto (.txt)");
    return;
  }

  this.uploadedFile = file;

  var self = this;
  var reader = new FileReader();
  reader.onload = function (e) {
    var fileContent = e.target.result;
    if (fileContent && fileContent.trim().length > 0) {
      if (self.onFileSelectCallback) {
        self.onFileSelectCallback(fileContent);
      }
      self.uploadedFile = null;
      self.render();
    } else {
      alert("O arquivo está vazio ou não contém texto válido");
      self.uploadedFile = null;
      self.render();
    }
  };
  reader.onerror = function (error) {
    console.error("Error reading file:", error);
    alert("Erro ao ler o arquivo. Por favor, tente novamente.");
    self.uploadedFile = null;
    self.render();
  };
  reader.readAsText(file);
};

Dropzone.prototype.removeFile = function () {
  this.uploadedFile = null;
  this.render();
};

Dropzone.prototype.setFile = function (file) {
  this.uploadedFile = file;
  this.render();
};

Dropzone.prototype.dispose = function () {
  this.container.innerHTML = "";
};
