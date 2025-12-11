import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema(
  {
    technology: { type: String, required: true, lowercase: true, trim: true, index: true },
    level: { type: String, required: true, lowercase: true, trim: true, index: true },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: Number, required: true },
    sourceId: { type: Number, default: null },
  },
  { timestamps: true }
);



const Question = mongoose.models.Question || mongoose.model('Question', QuestionSchema);
export default Question;
