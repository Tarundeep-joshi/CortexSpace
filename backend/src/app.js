import express from "express";
import { createServer } from "node:http";



import mongoose from "mongoose";
import { connectToServer } from "./controllers/SocketManager.js";

import cors from "cors";

import userRoutes from "./routes/users.routes.js";
 
const app = express();
const server  = createServer(app);
const io = connectToServer(server);


app.set("port", process.env.PORT || 8008);
app.use(cors({
    origin: [
        "http://localhost:3000",
        "https://cortexspace-frontend.onrender.com"
    ],
    credentials: true
}));

app.use(express.json({limit: "40kb"}));
app.use(express.urlencoded({limit: "40kb", extended: true}));

app.use("/api/v1/users", userRoutes);

app.get("/home", (req, res) => {
    return res.json({"hello" : "World"})
});

app.get("/", (req, res) => {
    res.send("CortexSpace Backend is running");
});

const start = async () => {
    const connectionDB = await mongoose.connect("mongodb+srv://tarundeepj_db_user:cortex369@cluster0.dzpinzr.mongodb.net/");
    console.log(`Mongo Connected to DB Host: ${connectionDB.connection.host}`)
   
    server.listen(app.get("port"), () => {
        console.log("Listening on port 8008")
    });

}

start();