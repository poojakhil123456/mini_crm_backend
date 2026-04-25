const router = require("express").Router();
const ctrl = require("../controllers/clientController");
const { auth, admin } = require("../middleware/auth");

// Add Client
router.post("/", auth, ctrl.addClient);

// Get All Clients
router.get("/", auth, ctrl.getClients);

// Get Single Client
router.get("/:id", auth, ctrl.getSingleClient);

// Update Client
router.put("/:id", auth, ctrl.updateClient);

// Delete Client (Admin only)
router.delete("/:id", auth, admin, ctrl.deleteClient);

module.exports = router;