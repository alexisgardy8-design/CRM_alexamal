import { Router } from 'express';
import { prisma } from '../db';

export const connectionsRouter = Router();

connectionsRouter.get('/:companyId/connections', async (req, res) => {
  const contacts = await prisma.contact.findMany({
    where: { companyId: req.params.companyId },
    select: { id: true },
  });
  const ids = contacts.map(c => c.id);
  const connections = await prisma.connection.findMany({
    where: { OR: [{ sourceId: { in: ids } }, { targetId: { in: ids } }] },
  });
  res.json(connections);
});
