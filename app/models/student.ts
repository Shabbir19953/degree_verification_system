
import mongoose, { Schema, models, model } from "mongoose";

const StudentSchema = new Schema(
  {
    registrationNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    fatherName: {
      type: String,
      required: true,
      trim: true,
    },

    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 4,
    },

    passingYear: {
      type: Number,
      required: true,
    },

    session: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const Student =
  models.Student || model("Student", StudentSchema);

export default Student;
