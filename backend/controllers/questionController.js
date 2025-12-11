import Question from '../models/questionModel.js';

export async function createQuestion(req, res) {
  try {
    const { technology, level, question, options, correctAnswer, sourceId } =
      req.body || {};

    if (!technology || !level || !question) {
      return res.status(400).json({
        success: false,
        message: 'technology, level and question are required.',
      });
    }

    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'options must be an array with at least 2 values.',
      });
    }

    const idx = Number(correctAnswer);
    if (Number.isNaN(idx) || idx < 0 || idx >= options.length) {
      return res.status(400).json({
        success: false,
        message: 'correctAnswer must be a valid index in options.',
      });
    }

    const doc = await Question.create({
      technology: technology.toString().toLowerCase().trim(),
      level: level.toString().toLowerCase().trim(),
      question,
      options,
      correctAnswer: idx,
      sourceId: sourceId ?? null,
    });

    return res.status(201).json({ success: true, question: doc });
  } catch (err) {
    console.error('Create question error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating question.',
    });
  }
}

export async function listQuestions(req, res) {
  try {
    const filter = {};
    if (req.query.technology) {
      filter.technology = req.query.technology.toString().toLowerCase().trim();
    }
    if (req.query.level) {
      filter.level = req.query.level.toString().toLowerCase().trim();
    }

    const questions = await Question.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, questions });
  } catch (err) {
    console.error('List questions error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while listing questions.',
    });
  }
}

export async function deleteQuestion(req, res) {
  try {
    const { id } = req.params;
    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: 'Question id is required.' });
    }

    const deleted = await Question.findByIdAndDelete(id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: 'Question not found.' });
    }

    return res.status(200).json({ success: true, message: 'Question deleted.' });
  } catch (err) {
    console.error('Delete question error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting question.',
    });
  }
}

export async function seedQuestions(req, res) {
  try {
    const { questions } = req.body;
    if (!Array.isArray(questions) || !questions.length) {
      return res
        .status(400)
        .json({ success: false, message: 'No questions provided.' });
    }

    const docs = questions.map((q) => ({
      technology: (q.technology || q.tech || '')
        .toString()
        .toLowerCase()
        .trim(),
      level: (q.level || '').toString().toLowerCase().trim(),
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      sourceId: q.sourceId ?? q.id ?? null,
    }));

    const inserted = await Question.insertMany(docs, { ordered: false });
    return res.status(201).json({ success: true, inserted: inserted.length });
  } catch (err) {
    console.error('Seed questions error:', err);
    if (err?.code === 11000) {
      return res.status(201).json({
        success: true,
        inserted: 0,
        message: 'Some questions already exist.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error while seeding questions.',
    });
  }
}

export async function getRandomQuestions(req, res) {
  try {
    const technology = (req.query.technology || '')
      .toString()
      .toLowerCase()
      .trim();
    const level = (req.query.level || '')
      .toString()
      .toLowerCase()
      .trim();
    const count = Math.max(
      1,
      Math.min(500, parseInt(req.query.count || '20', 10))
    );

    if (!technology || !level) {
      return res.status(400).json({
        success: false,
        message: 'technology and level query parameters are required.',
      });
    }

    const match = { technology, level };
    const totalMatching = await Question.countDocuments(match);

    if (!totalMatching) {
      return res.status(404).json({
        success: false,
        message: 'No questions found for this technology/level.',
      });
    }

    const sampleSize = Math.min(count, totalMatching);
    const pipeline = [
      { $match: match },
      { $sample: { size: sampleSize } },
      { $project: { __v: 0 } },
    ];
    const questions = await Question.aggregate(pipeline);

    return res
      .status(200)
      .json({ success: true, questions, totalAvailable: totalMatching });
  } catch (err) {
    console.error('Get random questions error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching questions.',
    });
  }
}
