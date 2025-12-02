var ParserWrapper = {
  parse: function (sourceCode) {
    try {
      if (!contractParser) {
        throw new Error(
          "Parser não inicializado. Aguarde o carregamento da gramática."
        );
      }
      var rawAst = contractParser.parse(sourceCode);
      // estrutura: { type: 'contract', title: string, sections: array }
      return createContractNode(rawAst.title, rawAst.sections);
    } catch (error) {
      var errorInfo = this.extractErrorInfo(error);
      var enhancedError = new Error(errorInfo.message);
      enhancedError.line = errorInfo.line;
      enhancedError.column = errorInfo.column;
      enhancedError.expected = errorInfo.expected;
      throw enhancedError;
    }
  },

  extractErrorInfo: function (error) {
    var err = error;

    if (err.hash) {
      var line = err.hash.line !== undefined ? err.hash.line : 0;
      var column = 0;

      if (err.hash.loc) {
        column = err.hash.loc.first_column || 0;
      }

      return {
        message: err.message || "Erro de sintaxe",
        line: line,
        column: column,
        expected: err.hash.expected || [],
      };
    }

    var lineMatch = err.message.match(/linha (\d+)/i);
    var line = lineMatch ? parseInt(lineMatch[1]) - 1 : 0;

    if (line === 0) {
      var parseErrorMatch = err.message.match(/Parse error on line (\d+)/i);
      if (parseErrorMatch) {
        line = parseInt(parseErrorMatch[1]) - 1;
      }
    }

    if (line === 0) {
      var lexErrorMatch = err.message.match(/Lexical error on line (\d+)/i);
      if (lexErrorMatch) {
        line = parseInt(lexErrorMatch[1]) - 1;
      }
    }

    return {
      message: err.message || "Erro ao analisar o código",
      line: line,
      column: 0,
      expected: [],
    };
  },

  validateSyntax: function (sourceCode) {
    var errors = [];

    try {
      if (!contractParser) {
        errors.push({
          message:
            "Parser não inicializado. Aguarde o carregamento da gramática.",
          line: 0,
          column: 0,
        });
        return errors;
      }
      contractParser.parse(sourceCode);
    } catch (error) {
      var errorInfo = this.extractErrorInfo(error);
      errors.push({
        message: errorInfo.message,
        line: errorInfo.line,
        column: errorInfo.column,
      });
    }

    return errors;
  },
};
