import mongoose from "mongoose";

/**
 * Generic atomic counter used to generate sequential numeric IDs
 * (e.g. order numbers like 1001, 1002, ...). Using a single document
 * per counter `name` and `$inc` guarantees no duplicates even with
 * concurrent writes.
 */
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // counter name e.g. "orderNumber"
  seq: { type: Number, default: 1000 },
});

const Counter = mongoose.model("Counter", counterSchema);

/**
 * Atomically increment the counter named `name` and return the new value.
 * If the counter doesn't exist yet it starts at the schema default (1000)
 * and returns 1001 on first call.
 */
export async function nextSequence(name) {
  const updated = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return updated.seq;
}

export default Counter;
