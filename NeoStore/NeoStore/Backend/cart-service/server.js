const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Estructura: { "email@user.com": [ { id, nombre, precio, imagen, cantidad } ] }
let carritos = {};

// Obtener carrito por usuario
app.get("/:userEmail", (req, res) => {
    const { userEmail } = req.params;
    res.json(carritos[userEmail] || []);
});

// Guardar/Actualizar todo el carrito de un usuario
app.post("/:userEmail", (req, res) => {
    const { userEmail } = req.params;
    const { items } = req.body;
    
    if (!Array.isArray(items)) {
        return res.status(400).json({ message: "Formato de items inválido" });
    }
    
    carritos[userEmail] = items;
    res.json({ message: "Carrito guardado exitosamente", cart: carritos[userEmail] });
});

// Vaciar carrito
app.post("/:userEmail/clear", (req, res) => {
    const { userEmail } = req.params;
    carritos[userEmail] = [];
    res.json({ message: "Carrito vaciado", cart: [] });
});

app.listen(3003, () => console.log("Cart service en puerto 3003"));
