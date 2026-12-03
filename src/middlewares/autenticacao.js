import jwt from 'jsonwebtoken';
import { ErroApi } from '../erros.js';

const SEGREDO = process.env.JWT_SECRET || 'fitnex-chave-secreta-2026';

export function autenticar(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [tipo, token] = authHeader.split(' ');

  if (tipo !== 'Bearer' || !token) {
    throw new ErroApi(401, 'Acesso restrito a recepcionistas autenticados.');
  }

  try {
    req.usuario = jwt.verify(token, SEGREDO);
    next();
  } catch {
    throw new ErroApi(401, 'Sessão expirada ou token inválido.');
  }
}