function createContractNode(title, content) {
  return {
    type: "contract",
    title: title,
    parts: content.filter(function (item) {
      return item.type === "part";
    }),
    objects: content.filter(function (item) {
      return item.type === "object";
    }),
    clauses: content.filter(function (item) {
      return item.type === "clause";
    }),
    signatures: content.filter(function (item) {
      return item.type === "signature";
    }),
  };
}

function createSectionNode(type, id, attributes) {
  return {
    type: type,
    id: id,
    attributes: attributes,
  };
}

function createObjectNode(attributes) {
  return {
    type: "object",
    attributes: attributes,
  };
}
