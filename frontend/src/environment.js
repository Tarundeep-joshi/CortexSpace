const IS_PROD = true;

const server = IS_PROD
    ? "https://cortexspace-backend.onrender.com"
    : "http://localhost:8008";

export default server;  