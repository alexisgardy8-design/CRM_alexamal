import { Router } from 'express';
import { prisma } from '../db';

export const companiesRouter = Router();

companiesRouter.get('/', async (_req, res) => {
  const companies = await prisma.company.findMany({ orderBy: { name: 'asc' } });
  res.json(companies);
});

companiesRouter.get('/:id', async (req, res) => {
  const company = await prisma.company.findUnique({ where: { id: req.params.id } });
  if (!company) return res.status(404).json({ error: 'Not found' });
  res.json(company);
});
