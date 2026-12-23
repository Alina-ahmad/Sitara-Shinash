import { Schema, model, models, Model } from "mongoose";

export interface ILessonSection {
  heading: string;
  body: string;
  image?: string;
}

export interface IConstellation {
  slug: string; // matches User.unlockedConstellations
  name: string;
  description: string;
  mythology?: string;
  image?: string;
  order: number; // position in the learning journey
  lines: number[][]; // pairs of star hipIds: the Graph edges
  lesson: ILessonSection[];
}

const LessonSectionSchema = new Schema<ILessonSection>(
  {
    heading: { type: String, required: true },
    body: { type: String, required: true },
    image: { type: String },
  },
  { _id: false }
);

const ConstellationSchema = new Schema<IConstellation>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    mythology: { type: String },
    image: { type: String },
    order: { type: Number, required: true, unique: true, min: 1 },
    lines: { type: [[Number]], default: [] },
    lesson: { type: [LessonSectionSchema], default: [] },
  },
  { timestamps: true }
);

const Constellation: Model<IConstellation> =
  models.Constellation ||
  model<IConstellation>("Constellation", ConstellationSchema);

export default Constellation;