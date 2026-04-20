import { Router } from 'express';
import { ds } from '../datasource';

export const triggersRouter = Router();

triggersRouter.get('/:companyId/triggers', async (req, res) => {
  res.json(await ds.getTriggers(req.params.companyId));
});
