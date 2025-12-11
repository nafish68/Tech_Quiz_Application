import express from 'express';
import {
  seedQuestions,
  getRandomQuestions,
  createQuestion,
  listQuestions,
  deleteQuestion,
} from '../controllers/questionController.js';
import auth from '../middlewares/auth.js';

const router = express.Router();

function isAdmin(user) {
  return (
    user?.isAdmin === true ||
    user?.role === 'admin' ||
    user?.role === 'teacher'
  );
}


router.post('/seed', auth, (req, res, next) => {
  if (!isAdmin(req.user)) {
    return res
      .status(403)
      .json({ success: false, message: 'Forbidden: Only admin can seed' });
  }
  return seedQuestions(req, res, next);
});

router.post('/', auth, (req, res, next) => {
  if (!isAdmin(req.user)) {
    return res
      .status(403)
      .json({ success: false, message: 'Forbidden: admin only' });
  }
  return createQuestion(req, res, next);
});

router.get('/admin', auth, (req, res, next) => {
  if (!isAdmin(req.user)) {
    return res
      .status(403)
      .json({ success: false, message: 'Forbidden: admin only' });
  }
  return listQuestions(req, res, next);
});

router.delete('/:id', auth, (req, res, next) => {
  if (!isAdmin(req.user)) {
    return res
      .status(403)
      .json({ success: false, message: 'Forbidden: admin only' });
  }
  return deleteQuestion(req, res, next);
});

router.get('/', auth, getRandomQuestions);

export default router;
