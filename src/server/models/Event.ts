import { Schema, model, models, Model } from "mongoose";

export interface IEvent {
  name: string;
  type: "meteor shower" | "solar eclipse";
  date: Date;
  visibility: string; // for Faisalabad
}

const EventSchema = new Schema<IEvent>({
  name: { type: String, required: true, unique: true },
  type: { type: String, enum: ["meteor shower", "solar eclipse"], required: true },
  date: { type: Date, required: true },
  visibility: { type: String, required: true },
});

const Event: Model<IEvent> = models.Event || model<IEvent>("Event", EventSchema);
export default Event;