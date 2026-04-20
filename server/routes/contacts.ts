import { Router } from 'express';
import { prisma } from '../db';

export const contactsRouter = Router();

contactsRouter.get('/:companyId/contacts', async (req, res) => {
  const contacts = await prisma.contact.findMany({
    where: { companyId: req.params.companyId },
    orderBy: { score: 'desc' },
  });
  res.json(contacts);
});

contactsRouter.post('/', async (req, res) => {
  try {
    const contact = await prisma.contact.create({ data: req.body });
    res.status(201).json(contact);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});
