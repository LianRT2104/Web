const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let juegos = [
    { id: 1, nombre: "GTA V", precio: 29.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/271590/header.jpg", rating: 5 },
    { id: 2, nombre: "Elden Ring", precio: 59.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg", rating: 5 },
    { id: 3, nombre: "EA FC 24", precio: 49.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2195250/header.jpg", rating: 4 },
    { id: 4, nombre: "Cyberpunk 2077", precio: 39.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg", rating: 5 },
    { id: 5, nombre: "Spider-Man 2", precio: 69.99, plataforma: ["ps5"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2653060/header.jpg", rating: 5 },
    { id: 6, nombre: "God of War Ragnarök", precio: 59.99, plataforma: ["ps4", "ps5", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2322010/header.jpg", rating: 5 },
    { id: 7, nombre: "Dragon Ball Sparking Zero", precio: 69.99, plataforma: ["ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1790600/header.jpg", rating: 5 },
    { id: 8, nombre: "Call of Duty Black Ops 6", precio: 69.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2933080/header.jpg", rating: 4 },
    { id: 9, nombre: "Hogwarts Legacy", precio: 59.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/990080/header.jpg", rating: 5 },
    { id: 10, nombre: "Resident Evil 4", precio: 49.99, plataforma: ["ps4", "ps5", "xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/header.jpg", rating: 5 },
    { id: 11, nombre: "Minecraft", precio: 26.95, plataforma: ["ps4", "xbox", "pc"], img: "https://assets.nintendo.com/image/upload/ar_16:9,c_lpad,dpr_2.0,f_auto,g_center,w_800/b_rgb:191919/v1/ncom/en_US/games/switch/m/minecraft-switch/hero", rating: 5 },
    { id: 12, nombre: "Halo Infinite", precio: 29.99, plataforma: ["xbox", "pc"], img: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1240440/header.jpg", rating: 4 }
];

app.get("/games", (req, res) => {
    res.json(juegos);
});

app.post("/games", (req, res) => {
    const { nombre, precio, plataforma, img, rating } = req.body;
    if (!nombre || !precio) {
        return res.status(400).json({ message: "Nombre y precio son obligatorios" });
    }
    const nuevoJuego = {
        id: juegos.length > 0 ? Math.max(...juegos.map(j => j.id)) + 1 : 1,
        nombre,
        precio: parseFloat(precio),
        plataforma: Array.isArray(plataforma) ? plataforma : ["pc"],
        img: img || "https://via.placeholder.com/300x180?text=Game",
        rating: parseInt(rating) || 5
    };
    juegos.push(nuevoJuego);
    res.status(201).json(nuevoJuego);
});

app.put("/games/:id", (req, res) => {
    const { id } = req.params;
    const { nombre, precio, plataforma, img, rating } = req.body;
    const juegoIndex = juegos.findIndex(j => j.id === parseInt(id));
    if (juegoIndex === -1) {
        return res.status(404).json({ message: "Juego no encontrado" });
    }
    const juegoActualizado = {
        ...juegos[juegoIndex],
        nombre: nombre || juegos[juegoIndex].nombre,
        precio: precio !== undefined ? parseFloat(precio) : juegos[juegoIndex].precio,
        plataforma: Array.isArray(plataforma) ? plataforma : juegos[juegoIndex].plataforma,
        img: img || juegos[juegoIndex].img,
        rating: rating !== undefined ? parseInt(rating) : juegos[juegoIndex].rating
    };
    juegos[juegoIndex] = juegoActualizado;
    res.json(juegoActualizado);
});

app.delete("/games/:id", (req, res) => {
    const { id } = req.params;
    const juegoIndex = juegos.findIndex(j => j.id === parseInt(id));
    if (juegoIndex === -1) {
        return res.status(404).json({ message: "Juego no encontrado" });
    }
    const juegoEliminado = juegos.splice(juegoIndex, 1);
    res.json({ message: "Juego eliminado con éxito", game: juegoEliminado[0] });
});

app.listen(3002, () => console.log("Catalog service en puerto 3002"));