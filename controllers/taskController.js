const Task = require("../models/Task");
const Client = require("../models/Client");
const { asyncWrap } = require("../middleware/errorHandler");

exports.addTask = asyncWrap(async (req, res) => {
  const { clientId } = req.params;
  const { title, description, dueDate, status } = req.body;

  const client = await Client.findById(clientId);
  if (!client) return res.status(404).json({ msg: "Client not found" });

  const task = await Task.create({
    title,
    description,
    dueDate,
    status,
    clientId,
  });

  res.status(201).json({ msg: "Task added successfully", task });
});

exports.getTasks = asyncWrap(async (req, res) => {
  const { clientId } = req.params;

  const client = await Client.findById(clientId);
  if (!client) return res.status(404).json({ msg: "Client not found" });

  const filter = { clientId };
  if (req.query.status && ["Pending", "Completed"].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
  res.json({ tasks });
});

exports.updateTask = asyncWrap(async (req, res) => {
  const allowed = ["title", "description", "dueDate", "status"];
  const update = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  }

  const task = await Task.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });

  if (!task) return res.status(404).json({ msg: "Task not found" });
  res.json({ msg: "Task updated successfully", task });
});

exports.deleteTask = asyncWrap(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ msg: "Task not found" });
  res.json({ msg: "Task deleted successfully" });
});
