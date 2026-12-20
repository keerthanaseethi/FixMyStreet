import mongoose from "mongoose";

export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const badId = (res, name = "ID") =>
  res.status(400).json({ message: `Invalid ${name}.` });