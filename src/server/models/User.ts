
import { Schema, model, models, Model } from "mongoose";

export interface IQuizResult {
  constellation: string;
  bestScore: number;
  attempts: number;
  passed: boolean;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  xp: number;
  username?: string;
  level: number;
  language: "en" | "ur";
  unlockedConstellations: string[];
  tracedConstellations: string[];
  quizResults: IQuizResult[];
  achievements: string[];
  currentStreak: number;
  longestStreak: number;
  lastActiveDate?: Date;
}

const QuizResultSchema = new Schema<IQuizResult>(
  {
    constellation: { type: String, required: true },
    bestScore: { type: Number, default: 0, min: 0, max: 100 },
    attempts: { type: Number, default: 0, min: 0 },
    passed: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    xp: { type: Number, default: 0, min: 0, index: -1 },
    level: { type: Number, default: 1, min: 1 },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    
    language: {
      type: String,
      enum: ["en", "ur"],
      default: "en",
    },

    unlockedConstellations: {
      type: [String],
      default: ["orion"],
    },

    tracedConstellations: { type: [String], default: [] },

    quizResults: {
      type: [QuizResultSchema],
      default: [],
    },

    achievements: {
      type: [String],
      default: [],
    },

    currentStreak: { type: Number, default: 0, min: 0 },
    longestStreak: { type: Number, default: 0, min: 0 },

    lastActiveDate: { type: Date },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  models.User || model<IUser>("User", UserSchema);

export default User;
