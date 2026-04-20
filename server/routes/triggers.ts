import { Router } from 'express';
import { prisma } from '../db';

export const triggersRouter = Router();

triggersRouter.get('/:companyId/triggers', async (req, res) => {
  const triggers = await prisma.triggerEvent.findMany({
    where: { companyId: req.params.companyId },
    orderBy: { date: 'desc' },
  });
  res.json(triggers);
});
