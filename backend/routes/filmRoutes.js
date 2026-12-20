// Rute resource /film.
const express = require("express");
const controller = require("../controllers/filmController");
const { validasiQuery } = require("../middlewares/validasiQuery");
const { authRequired, adminOnly } = require("../middlewares/auth");

const router = express.Router();

router.get("/", validasiQuery({ sort: controller.SORT_FIELDS, fields: controller.FIELDS }), controller.getAll);
router.get("/:id", controller.getById);
router.post("/", authRequired, controller.create);
router.put("/:id", authRequired, controller.update);
router.delete("/:id", authRequired, adminOnly, controller.remove);

module.exports = router;
