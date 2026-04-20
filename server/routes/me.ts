import { Router } from 'express';
import { ds } from '../datasource';

export const meRouter = Router();

meRouter.get('/', async (_req, res) => {
  res.json(await ds.getUser());
});
