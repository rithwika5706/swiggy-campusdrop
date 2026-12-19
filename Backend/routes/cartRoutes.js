
import express from "express";

const router = express.Router();

const getCart = (req) => {
    req.session.cart ??= {};
    return req.session.cart;
};

// Get cart
router.get("/", (req, res) => {
    res.json({ cart: getCart(req) });
});

// Add item or change quantity
router.post("/add", (req, res) => {
    const { item, delta = 1 } = req.body;

    if (
        !item?.id ||
        !item?.name ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0 ||
        !Number.isInteger(delta) ||
        delta === 0
    ) {
        return res.status(400).json({ error: "Invalid cart item." });
    }

    const cart = getCart(req);
    const existing = cart[item.id]?.qty || 0;
    const qty = existing + delta;

    if (qty <= 0) {
        delete cart[item.id];
    } else {
        cart[item.id] = {
            ...item,
            price: Number(item.price),
            qty
        };
    }

    res.json({ cart });
});

// Set item quantity
router.put("/update/:itemId", (req, res) => {
    const { qty } = req.body;
    const cart = getCart(req);
    const item = cart[req.params.itemId];

    if (!item) {
        return res.status(404).json({ error: "Item not found." });
    }

    if (!Number.isInteger(qty) || qty < 0) {
        return res.status(400).json({ error: "Invalid quantity." });
    }

    if (qty === 0) {
        delete cart[req.params.itemId];
    } else {
        item.qty = qty;
    }

    res.json({ cart });
});

// Remove item
router.delete("/remove/:itemId", (req, res) => {
    const cart = getCart(req);
    delete cart[req.params.itemId];

    res.json({ cart });
});

// Clear cart
router.delete("/clear", (req, res) => {
    req.session.cart = {};

    res.json({ cart: req.session.cart });
});

export default router;
