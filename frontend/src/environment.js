const IS_PROD = true;

const server = IS_PROD
    ? "https://cortexspacebackend.onrender.com"
    : "http://localhost:8008";

export default server;  