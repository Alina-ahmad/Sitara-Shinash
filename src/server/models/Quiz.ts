
import { Schema, model, models, Model } from "mongoose";

export interface IQuestion {
  prompt: string;
  options: string[];
  answer: number;
}

export interface IQuiz {
  constellation: string;
  passingScore: number;
  questions: IQuestion[];
}

const QuestionSchema = new Schema<IQuestion>(
  {
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (options: string[]) => options.length >= 2,
        message: "A question must have at least 2 options.",
      },
    },
    answer: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (this: any, answer: number) {
          return answer < this.options.length;
        },
        message: "Answer must be a valid option index.",
      },
    },
  },
  { _id: false }
);

const QuizSchema = new Schema<IQuiz>(
  {
    constellation: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    passingScore: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
    questions: {
      type: [QuestionSchema],
      required: true,
      validate: {
        validator: (questions: IQuestion[]) => questions.length > 0,
        message: "A quiz must contain at least one question.",
      },
    },
  },
  { timestamps: true }
);

const Quiz: Model<IQuiz> =
  models.Quiz || model<IQuiz>("Quiz", QuizSchema);

export default Quiz;
