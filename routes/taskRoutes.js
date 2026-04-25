const router = require("express").Router();
const ctrl = require("../controllers/taskController");
const { auth } = require("../middleware/auth");

// Add Task for Client
router.post("/:clientId", auth, ctrl.addTask);

// Get All Tasks of Client
router.get("/:clientId", auth, ctrl.getTasks);

// Update Task
router.put("/:id", auth, ctrl.updateTask);

// Delete Task
router.delete("/:id", auth, ctrl.deleteTask);

module.exports = router;