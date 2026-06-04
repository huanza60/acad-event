import express from 'express';
import cors from 'cors';
import { env, validarEnv } from './config/env.js';
import { adminRoutes } from './routes/adminRoutes.js';
import { authRoutes } from './routes/authRoutes.js';
import { eventoRoutes } from './routes/eventoRoutes.js';
import { inscricaoRoutes } from './routes/inscricaoRoutes.js';
import { errorMiddleware, notFound } from './middlewares/errorMiddleware.js';

validarEnv();

const app = express();

app.use(
  cors({
    origin: env.frontendOrigin === '*' ? true : env.frontendOrigin,
    credentials: true
  })
);
app.use(express.json());

app.get('/api/saude', (req, res) => {
  res.json({ estado: 'activo', nome: 'AcadEvent API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/eventos', eventoRoutes);
app.use('/api/inscricoes', inscricaoRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorMiddleware);

app.listen(env.port, () => {
  if (env.nodeEnv !== 'test') {
    console.info(`AcadEvent API disponível na porta ${env.port}`);
  }
});
