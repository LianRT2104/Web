const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Estructura: { "email@user.com": [ { id, nombre, precio, img } ] }
let favoritos = {};

// Obtener favoritos por usuario
app.get("/:userEmail", (req, res) => {
    const { userEmail } = req.params;
    res.json(favoritos[userEmail] || []);
});

// Guardar/Actualizar favoritos de un usuario
app.post("/:userEmail", (req, res) => {
    const { userEmail } = req.params;
    const { items } = req.body;
    
    if (!Array.isArray(items)) {
        return res.status(400).json({ message: "Formato de items inválido" });
    }
    
    favoritos[userEmail] = items;
    res.json({ message: "Favoritos guardados exitosamente", favorites: favoritos[userEmail] });
});

app.listen(3004, () => console.log("Favorite service en puerto 3004"));
