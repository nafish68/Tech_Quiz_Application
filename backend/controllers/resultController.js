import Result from '../models/resultModel.js';

export async function createResult(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ success: false, message: 'Not authenticated' });
    }

    const { title, technology, level, answers } = req.body;
    const totalQuestions = Number(req.body.totalQuestions);
    const correct = Number(req.body.correct);
    const wrongIn =
      req.body.wrong !== undefined ? Number(req.body.wrong) : undefined;

    if (
      !technology ||
      !level ||
      Number.isNaN(totalQuestions) ||
      Number.isNaN(correct)
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Missing or invalid required fields: technology, level, totalQuestions (number), correct (number).',
      });
    }

    const computedWrong = !Number.isNaN(wrongIn)
      ? Math.max(0, Math.floor(wrongIn))
      : Math.max(0, Math.floor(totalQuestions) - Math.floor(correct));

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field for creation: title',
      });
    }

    let answersArray = [];
    if (Array.isArray(answers)) {
      answersArray = answers.map((a) => ({
        question: String(a.question || ''),
        options: Array.isArray(a.options) ? a.options.map(String) : [],
        correctAnswer:
          typeof a.correctAnswer === 'number' ? a.correctAnswer : -1,
        selectedAnswer:
          typeof a.selectedAnswer === 'number' ? a.selectedAnswer : -1,
      }));
    }

    const payload = {
      title: String(title).trim(),
      technology: String(technology).trim().toLowerCase(),
      level: String(level).trim().toLowerCase(),
      totalQuestions: Math.max(0, Math.floor(totalQuestions)),
      correct: Math.max(0, Math.floor(correct)),
      wrong: computedWrong,
      user: req.user._id,
      answers: answersArray,
    };

    const created = await Result.create(payload);
    return res
      .status(201)
      .json({ success: true, message: 'Result created', result: created });
  } catch (err) {
    console.error('createResult error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Server error' });
  }
}

export async function listResults(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ success: false, message: 'Not authenticated' });
    }

    const { technology, page = 1, limit = 50, all } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(500, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    const isAdmin =
      req.user?.isAdmin === true || req.user?.role === 'admin';

    if (String(all) === 'true') {
      if (!isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: only admin can view all results',
        });
      }
    } else {
      query.user = req.user._id;
    }

    if (technology && String(technology).toLowerCase() !== 'all') {
      query.technology = {
        $regex: `^${String(technology).trim()}$`,
        $options: 'i',
      };
    }

    const [total, items] = await Promise.all([
      Result.countDocuments(query),
      Result.find(query)
        .populate('user', 'name email') 
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
    ]);

    return res.json({
      success: true,
      results: items,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    console.error('listResults error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Server error' });
  }
}

export async function getResultById(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ success: false, message: 'Not authenticated' });
    }

    const { id } = req.params;
    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: 'Result id is required' });
    }

    const isAdmin =
      req.user?.isAdmin === true || req.user?.role === 'admin';

    const result = await Result.findById(id)
      .populate('user', 'name email')
      .lean();

    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: 'Result not found' });
    }

    if (!isAdmin && String(result.user?._id) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ success: false, message: 'Forbidden' });
    }

    return res.json({ success: true, result });
  } catch (err) {
    console.error('getResultById error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Server error' });
  }
}
