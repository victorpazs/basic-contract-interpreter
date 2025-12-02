var SemanticValidator = {
  validate: function (ast) {
    console.log(ast);
    console.log("--------------------------------");
    console.log("--------------------------------");
    var errors = [];

    if (!ast || ast.type !== "contract") {
      errors.push("Estrutura de arquivo inválida.");
      return errors;
    }

    if (ast.objects.length > 0) {
      var contractObject = ast.objects[0];
      var value = contractObject.attributes["valor"];

      if (value === undefined) {
        errors.push("Objeto está faltando o atributo 'valor'.");
      } else if (typeof value === "number" && value <= 0) {
        errors.push(
          "Valor inválido: O valor do contrato deve ser positivo (encontrado " +
            value +
            ")."
        );
      }
    } else {
      errors.push("Seção de Objeto do Contrato ausente.");
    }

    // Validar que cada assinatura corresponde a uma parte existente
    ast.signatures.forEach(function (sig) {
      var correspondingPart = ast.parts.find(function (p) {
        return p.id === sig.id;
      });

      if (!correspondingPart) {
        errors.push(
          "Assinatura inválida: não existe parte com ID '" +
            sig.id +
            "'. A assinatura deve corresponder a uma parte definida."
        );
      } else {
        // Validar que o nome da assinatura corresponde ao nome da parte
        var partName = correspondingPart.attributes["nome"];
        var signatureName = sig.attributes["nome"];

        if (partName && signatureName) {
          if (partName !== signatureName) {
            errors.push(
              "Inconsistência na assinatura '" +
                sig.id +
                "': o nome na assinatura ('" +
                signatureName +
                "') não corresponde ao nome da parte ('" +
                partName +
                "')."
            );
          }
        } else if (!signatureName) {
          errors.push(
            "Assinatura '" + sig.id + "' está faltando o atributo 'nome'."
          );
        }
      }
    });

    // Validar que todas as partes têm assinaturas correspondentes
    ast.parts.forEach(function (part) {
      var correspondingSignature = ast.signatures.find(function (s) {
        return s.id === part.id;
      });

      if (!correspondingSignature) {
        errors.push(
          "Assinatura ausente: a parte '" +
            part.id +
            "' deve ter uma assinatura correspondente."
        );
      }
    });

    ast.signatures.forEach(function (sig) {
      if (sig.attributes.data) {
        var dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(sig.attributes.data)) {
          errors.push(
            "Formato de data inválido na assinatura '" +
              sig.id +
              "'. Use AAAA-MM-DD."
          );
        }
      }
    });

    return errors;
  },
};
