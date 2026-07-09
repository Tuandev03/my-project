const express = require("express");
const router = express.Router();
const customerController = require("../controllers/customerController");

// Định nghĩa các đường dẫn API
router.get("/", customerController.getAllCustomers);
router.get("/:phone/history", customerController.getCustomerHistory);
router.put("/:id", customerController.updateCustomer);

module.exports = router;