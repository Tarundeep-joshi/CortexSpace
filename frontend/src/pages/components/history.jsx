import React, { useEffect, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import HomeIcon from '@mui/icons-material/Home';

import Box from '@mui/material/Box';
import CardActions from '@mui/material/CardActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { IconButton } from '@mui/material';

export default function History() {


    const {getHistoryOfUser} = useContext(AuthContext)

    const [meetings, setMeetings] = useState([])


    const routeTo = useNavigate();

   useEffect(() => {
    const fetchHistory = async () => {
        try {
            const meetingHistory = await getHistoryOfUser();

            console.log("Meeting History:", meetingHistory);

            setMeetings(meetingHistory);

        } catch (err) {
            console.log("History fetch error:", err);
        }
    };

    fetchHistory();
}, []);

let formatDate = (dateString) => {
    
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const year = date.getFullYear();

   return `${day}/${month}/${year}`

}

    return (
        <div> 
             <IconButton onClick={() => {
                            routeTo("/home")
                        }}>
                            <HomeIcon/>
                        </IconButton> 
                {
                   meetings.map((e, i) => {
              return (
             <React.Fragment key={i}>
            <Card variant="outlined">

                              <CardContent>
      <CardContent>
    <Typography gutterBottom sx={{ color: 'text.secondary', fontSize: 14 }}>
        Meeting Code: {e.meetingCode}
    </Typography>

    <Typography sx={{ color: 'text.secondary', mb: 1.5 }}>
        Username: {e.username || e.user_id}
    </Typography>

    <Typography sx={{ color: 'text.secondary', mb: 1.5 }}>
        Date: {formatDate(e.date)}
    </Typography>

    <Typography sx={{ color: 'text.secondary', mb: 1.5 }}>
        Time: {new Date(e.date).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        })}
    </Typography>
</CardContent>
    </CardContent>
    <CardActions>
      <Button size="small">Learn More</Button>
    </CardActions>

                         </Card>
                                </React.Fragment>
    );
                    })
                }

        </div>
    )
}