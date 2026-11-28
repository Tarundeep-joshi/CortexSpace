import httpStatus from "http-status";
import { User } from "../models/user.models.js";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import Meeting from "../models/meeting.model.js";


const login = async (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Please provide username and password"
        });
    }

    try {

        const existingUser = await User.findOne({ username });

        if (!existingUser) {
            return res.status(httpStatus.NOT_FOUND).json({
                message: "User not Found"
            });
        }

        if (await bcrypt.compare(password, existingUser.password)) {

            let token = crypto.randomBytes(20).toString("hex");

            existingUser.token = token;

            await existingUser.save();

            return res.status(httpStatus.OK).json({
                token: token
            });
        }

        return res.status(httpStatus.UNAUTHORIZED).json({
            message: "Invalid password"
        });

   } catch (e) {

    console.log("REGISTER ERROR:", e);

    return res.status(500).json({
        message: `Something went wrong ${e}`
    });
}
};


const register = async (req, res) => {

    console.log("REGISTER API HIT", req.body);

    const { name, username, password } = req.body;

    try {

        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(httpStatus.FOUND).json({
                message: "User already exists"
            });
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name,
            username: username,
            password: hashPassword
        });

        await newUser.save();

        return res.status(httpStatus.CREATED).json({
            message: "User Registered"
        });

    } catch (e) {

        return res.status(500).json({
            message: `Something went wrong ${e}`
        });
    }
};

const getUserHistory = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const meetings = await Meeting.find({
            user_id: user.username
        }).sort({ date: -1 });

        return res.status(200).json(meetings);

    } catch (e) {
        console.log("History Error:", e);

        return res.status(500).json({
            message: `Something went wrong ${e}`
        });
    }
}; 

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;

    try {
        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({
                message: "User not found"
            });
        }

        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code,
            date: new Date()
        });

        await newMeeting.save();

        return res.status(httpStatus.CREATED).json({
            message: "Added code to history"
        });

    } catch (e) {
        console.log("ADD HISTORY ERROR:", e);

        return res.status(500).json({
            message: `Something went wrong ${e}`
        });
    }
};

export { login, register, getUserHistory, addToHistory};