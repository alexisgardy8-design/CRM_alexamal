import { Router } from 'express';
import { prisma } from '../db';

export const outreachRouter = Router();

outreachRouter.get('/:companyId/outreach', async (req, res) => {
  const contacts = await prisma.contact.findMany({
    where: { companyId: req.params.companyId },
    select: { id: true },
  });
  const ids = contacts.map(c => c.id);
  const outreach = await prisma.outreachSuggestion.findMany({
    where: { contactId: { in: ids } },
    orderBy: { priority: 'asc' },
  });
  res.json(outreach);
});
