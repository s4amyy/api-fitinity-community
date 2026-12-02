const AppError = require('../utils/AppError');

// validate({ params, query, body }) -> resultados em req.valid.{params,query,body}
module.exports = (schemas) => (req, res, next) => {
  req.valid = {};
  const errors = [];

  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (result.success) {
      req.valid[key] = result.data;
    } else {
      errors.push(...result.error.issues.map((i) => ({ field: i.path.join('.') || key, message: i.message })));
    }
  }

  if (errors.length) throw new AppError(422, 'Dados inválidos', errors);
  next();
};
