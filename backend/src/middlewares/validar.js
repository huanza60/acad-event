export const validar = (schema) => (req, res, next) => {
  const dados = schema.parse({
    body: req.body,
    params: req.params,
    query: req.query
  });

  req.body = dados.body ?? req.body;
  req.params = dados.params ?? req.params;
  req.query = dados.query ?? req.query;
  next();
};
