import { Router } from 'express';
import { ds } from '../datasource';

export const connectionsRouter = Router();

connectionsRouter.get('/:companyId/connections', async (req, res) => {
  res.json(await ds.getConnections(req.params.companyId));
});
