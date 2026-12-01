import React, { useState, useContext } from 'react';
import withAuth from '../utils/withAuth';
import { useNavigate } from 'react-router-dom';
import "../App.css";
import { AuthContext } from '../context/AuthContext';
import { Button, IconButton, TextField } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
function HomeComponent() {


    let navigate = useNavigate();
    const { handleLogout } = useContext(AuthContext);
    const [meetingCode, setMeetingCode] = useState("");

 let handleJoinVideoCall = async () => {
    if (meetingCode.trim()) {
        navigate(`/${meetingCode}`);
    }
};  
    return (
    <>
        <div className="navBar">
            <div style={{ display: "flex", alignItems: "center" }}>
                <h2>CortexSpace Call</h2>
            </div>

            <div style={{ display: "flex", alignItems: "center" }}>
                <IconButton onClick={
                    () => {
                        navigate("/history")
                    }
                }>
                    <RestoreIcon />
                </IconButton>

                <p>History</p>

                <Button onClick={() => {
                 handleLogout();
                  navigate("/");
                  }}>
    Logout
</Button>
            </div>
        </div>

        <div className="meetContainer">

            {/* LEFT PANEL */}
            <div className="leftPanel">
                <div>
                    <h2>Just a Call Away</h2>

                    <div style={{ display: "flex", gap: "10px" }}>
                        <TextField
                            onChange={e => setMeetingCode(e.target.value)}
                            label="Meeting Code"
                            variant="outlined"
                        />

                        <Button
                            onClick={handleJoinVideoCall}
                            variant="contained"
                        >
                            JOIN
                        </Button>
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL */}
            <div className="rightPanel">
                <img
                    src="/undraw_remote-meeting_kqj0.png"
                    alt="Remote meeting"
                />
            </div>

        </div>
    </>
);
}

export default withAuth(HomeComponent);