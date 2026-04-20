import { Router } from 'express';
import { ds } from '../datasource';

export const companiesRouter = Router();

companiesRouter.get('/', async (_req, res) => {
  res.json(await ds.getCompanies());
});

companiesRouter.get('/:id', async (req, res) => {
  const company = await ds.getCompany(req.params.id);
  if (!company) return res.status(404).json({ error: 'Not found' });
  res.json(company);
});
