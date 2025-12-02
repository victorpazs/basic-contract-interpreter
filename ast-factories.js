/**
 * Factory to create the root Contract node.
 */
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

/**
 * Factory to create generic sections (Part, Clause, Signature).
 */
function createSectionNode(type, id, attributes) {
  return {
    type: type, // 'part', 'clause', 'signature'
    id: id, // e.g., 'buyer', 'payment'
    attributes: attributes, // Object { key: value }
  };
}

/**
 * Factory to create the Object node (which has no ID).
 */
function createObjectNode(attributes) {
  return {
    type: "object",
    attributes: attributes,
  };
}
