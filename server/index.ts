import 'dotenv/config';
import express from 'express';
import { companiesRouter } from './routes/companies';
import { contactsRouter } from './routes/contacts';
import { triggersRouter } from './routes/triggers';
import { connectionsRouter } from './routes/connections';
import { outreachRouter } from './routes/outreach';
import { meRouter } from './routes/me';

const app = express();
app.use(express.json());

app.use('/api/me', meRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/companies', contactsRouter);
app.use('/api/companies', triggersRouter);
app.use('/api/companies', connectionsRouter);
app.use('/api/companies', outreachRouter);
app.post('/api/contacts', contactsRouter);

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
