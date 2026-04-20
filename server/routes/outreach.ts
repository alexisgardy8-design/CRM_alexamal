import { Router } from 'express';
import { ds } from '../datasource';

export const outreachRouter = Router();

outreachRouter.get('/:companyId/outreach', async (req, res) => {
  res.json(await ds.getOutreach(req.params.companyId));
});
