import { Router } from 'express';
import jwt from 'jsonwebtoken';

export const authRouter = Router();

const SECRET = process.env.JWT_SECRET ?? 'dev-secret';
const EIGHT_HOURS = 8 * 60 * 60;

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (
    email !== process.env.LOGIN_EMAIL ||
    password !== process.env.LOGIN_PASSWORD
  ) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }

  const token = jwt.sign({ email }, SECRET, { expiresIn: EIGHT_HOURS });

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: EIGHT_HOURS * 1000,
  });

  res.json({ ok: true });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});
