import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth';
import { companiesRouter } from './routes/companies';
import { contactsRouter } from './routes/contacts';
import { triggersRouter } from './routes/triggers';
import { connectionsRouter } from './routes/connections';
import { outreachRouter } from './routes/outreach';
import { meRouter } from './routes/me';
import { requireAuth } from './middleware/requireAuth';

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRouter);

app.use('/api/me', requireAuth, meRouter);
app.use('/api/companies', requireAuth, companiesRouter);
app.use('/api/companies', requireAuth, contactsRouter);
app.use('/api/companies', requireAuth, triggersRouter);
app.use('/api/companies', requireAuth, connectionsRouter);
app.use('/api/companies', requireAuth, outreachRouter);
app.post('/api/contacts', requireAuth, contactsRouter);

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
