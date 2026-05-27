const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
app.use(cors());

app.use("/auth", createProxyMiddleware({
    target: "http://auth-service:3001",
    changeOrigin: true,
    pathRewrite: { "^/auth": "" }
}));

app.use("/catalog", createProxyMiddleware({
    target: "http://catalog-service:3002",
    changeOrigin: true,
    pathRewrite: { "^/catalog": "" }
}));

app.use("/cart", createProxyMiddleware({
    target: "http://cart-service:3003",
    changeOrigin: true,
    pathRewrite: { "^/cart": "" }
}));

app.use("/favorites", createProxyMiddleware({
    target: "http://favorite-service:3004",
    changeOrigin: true,
    pathRewrite: { "^/favorites": "" }
}));

app.listen(3000, () => {
    console.log("API Gateway corriendo en puerto 3000");
});