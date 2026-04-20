import { Router } from 'express';
import { ds } from '../datasource';

export const contactsRouter = Router();

contactsRouter.get('/:companyId/contacts', async (req, res) => {
  res.json(await ds.getContacts(req.params.companyId));
});

contactsRouter.post('/', async (req, res) => {
  try {
    res.status(201).json(await ds.createContact(req.body));
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});
