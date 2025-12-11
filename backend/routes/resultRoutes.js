import express from 'express';
import {
  createResult,
  listResults,
  getResultById,
} from '../controllers/resultController.js';
import authMiddleware from '../middlewares/auth.js';

const resultRouter = express.Router();

resultRouter.post('/', authMiddleware, createResult);


resultRouter.get('/', authMiddleware, listResults);


resultRouter.get('/:id', authMiddleware, getResultById);

export default resultRouter;
