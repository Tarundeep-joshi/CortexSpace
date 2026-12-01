import { createContext, useState } from "react";
import axios from "axios";
import httpStatus from "http-status";
import server from "../environment";

export const AuthContext = createContext({});

const client = axios.create({
    baseURL: `${server}/api/v1/users`
});

export const AuthProvider = ({ children }) => {

    // Restore login state from localStorage on refresh
    const [userData, setUserData] = useState(() => {
        const token = localStorage.getItem("token");

        return token ? { token } : null;
    });

    // REGISTER
    const handleRegister = async (name, username, password) => {
        const request = await client.post("/register", {
            name,
            username,
            password
        });

        if (request.status === httpStatus.CREATED) {
            return request.data.message;
        }
    };

    // LOGIN
    const handleLogin = async (username, password) => {

        const request = await client.post("/login", {
            username,
            password
        });

        if (request.status === httpStatus.OK) {

            const token = request.data.token;

            localStorage.setItem("token", token);

            setUserData({ token });

            return request.data;
        }
    };

    // LOGOUT
    const handleLogout = () => {

        localStorage.removeItem("token");

        setUserData(null);
    };

    // GET HISTORY
    const getHistoryOfUser = async () => {

        const request = await client.get("/get_all_activity", {
            params: {
                token: localStorage.getItem("token")
            }
        });

        return request.data;
    };

    // ADD HISTORY
    const addToUserHistory = async (meetingCode) => {

        const request = await client.post("/add_to_activity", {
            token: localStorage.getItem("token"),
            meeting_code: meetingCode
        });

        return request;
    };

    const data = {
        userData,
        setUserData,
        handleRegister,
        handleLogin,
        handleLogout,
        getHistoryOfUser,
        addToUserHistory
    };

    return (
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    );
};