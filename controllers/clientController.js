const Client = require("../models/Client");
const Task = require("../models/Task");
const { asyncWrap } = require("../middleware/errorHandler");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.addClient = asyncWrap(async (req, res) => {
  const { fullName, email, phone, company, status } = req.body;
  const client = await Client.create({ fullName, email, phone, company, status });
  res.status(201).json({ msg: "Client added successfully", client });
});

exports.getClients = asyncWrap(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.search) {
    const term = escapeRegex(req.query.search.trim());
    filter.$or = [
      { fullName: { $regex: term, $options: "i" } },
      { email: { $regex: term, $options: "i" } },
      { company: { $regex: term, $options: "i" } },
    ];
  }
  if (req.query.status && ["Active", "Inactive"].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const [clients, total] = await Promise.all([
    Client.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Client.countDocuments(filter),
  ]);

  res.json({
    clients,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit) || 1,
      totalClients: total,
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  });
});

exports.getSingleClient = asyncWrap(async (req, res) => {
  const client = await Client.findById(req.params.id);
  if (!client) return res.status(404).json({ msg: "Client not found" });
  res.json({ client });
});

exports.updateClient = asyncWrap(async (req, res) => {
  const allowed = ["fullName", "email", "phone", "company", "status"];
  const update = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  }

  const client = await Client.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });

  if (!client) return res.status(404).json({ msg: "Client not found" });
  res.json({ msg: "Client updated", client });
});

exports.deleteClient = asyncWrap(async (req, res) => {
  const client = await Client.findByIdAndDelete(req.params.id);
  if (!client) return res.status(404).json({ msg: "Client not found" });

  await Task.deleteMany({ clientId: client._id });

  res.json({ msg: "Client deleted successfully" });
});
