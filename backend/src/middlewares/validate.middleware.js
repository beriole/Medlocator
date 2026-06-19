import { ZodError } from 'zod';

// Valide req.{body,params,query} contre un schéma Zod.
// En cas d'échec, renvoie 400 avec la liste des erreurs par champ.
export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({ body: req.body, params: req.params, query: req.query });
    if (parsed.body) req.body = parsed.body;
    if (parsed.params) req.params = parsed.params;
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({
        error: 'Validation échouée',
        details: err.errors.map((e) => ({ champ: e.path.slice(1).join('.'), message: e.message })),
      });
    }
    next(err);
  }
};
