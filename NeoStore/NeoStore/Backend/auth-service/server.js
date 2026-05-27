const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let usuarios = [];

app.post("/register", (req, res) => {
    const { nombre, email, password } = req.body;

    if (usuarios.find(u => u.email === email)) {
        return res.status(400).json({ message: "Usuario ya existe" });
    }

    const nuevo = { id: Date.now(), nombre, email, password };
    usuarios.push(nuevo);

    res.json({ message: "Registro exitoso" });
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;

    // Validar credenciales de administrador seed
    if ((email === "admin" || email === "admin@neostore.com") && password === "admin") {
        return res.json({
            message: "Login exitoso",
            user: { id: 0, nombre: "Administrador", email: "admin@neostore.com", isAdmin: true }
        });
    }

    const user = usuarios.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.status(401).json({ message: "Credenciales incorrectas" });
    }

    res.json({ message: "Login exitoso", user });
});

app.listen(3001, () => console.log("Auth service en puerto 3001"));