const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Task title is required"],
    trim: true
  },
  description: {
    type: String,
    required: [true, "Task description is required"],
    trim: true
  },
  dueDate: {
    type: Date,
    required: [true, "Due date is required"]
  },
  status: {
    type: String,
    enum: ["Pending", "Completed"],
    default: "Pending"
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client",
    required: [true, "Client ID is required"]
  }
}, { timestamps: true });

module.exports = mongoose.model("Task", taskSchema);
