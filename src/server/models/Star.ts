import { Schema, model, models, Model } from "mongoose";

export interface IStar {
  hipId: number; // Hipparcos catalogue number
  name: string;
  designation?: string;
  constellation: string; // constellation slug, e.g. "orion"
  ra: number; // degrees, -180 to 180, J2000 (D3-Celestial format)
  dec: number; // degrees, J2000
  magnitude: number; // smaller = brighter
  distanceLy?: number;
  spectralType?: string;
  nameMeaning?: string;
  facts: string[];
}

const StarSchema = new Schema<IStar>(
  {
    hipId: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    designation: { type: String, trim: true },
    constellation: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    ra: { type: Number, required: true, min: -180, max: 180 },
    dec: { type: Number, required: true, min: -90, max: 90 },
    magnitude: { type: Number, required: true },
    distanceLy: { type: Number, min: 0 },
    spectralType: { type: String, trim: true },
    nameMeaning: { type: String },
    facts: { type: [String], default: [] },
  },
  { timestamps: true }
);

const Star: Model<IStar> = models.Star || model<IStar>("Star", StarSchema);

export default Star;