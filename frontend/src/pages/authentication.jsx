import CssBaseline from '@mui/material/CssBaseline';
import Stack from '@mui/material/Stack';
import React from 'react';
import { useNavigate } from "react-router-dom";
import SignInCard from './components/SignInCard';
import Content from './components/Content';

import { AuthContext } from '../context/AuthContext'; 
import { Snackbar } from '@mui/material';


export default function SignInSide(props) {

  const [username, setUsername] = React.useState("");
const [password, setPassword] = React.useState("");
const [name, setName] = React.useState("");
const [error, setError] = React.useState("");
const [message, setMessage] = React.useState("");

  const [formState, setFormState] = React.useState(0); 

  const [open, setOpen] = React.useState(false);

  const { handleRegister, handleLogin } = React.useContext(AuthContext);

let handleAuth = async () => {
  try {

    // SIGN IN
   if (formState === 0) {

    await handleLogin(username, password);

    setMessage("Login successful");
    setOpen(true);

    setTimeout(() => {
        navigate("/home");
    }, 800);
}

    // SIGN UP
    if (formState === 1) {

      console.log("REGISTER BUTTON CLICKED");

      let result = await handleRegister(name, username, password);

      console.log(result);

      setMessage(result);
      setOpen(true);

      setError("");
      setFormState(0);
      setUsername("");
      setPassword("");
      setName("");
    }

  } catch (err) {

    console.log(err);

    let message = err.response?.data?.message || err.message;

    setError(message);
  }
};

const navigate = useNavigate();

  return (
    <>
      <CssBaseline enableColorScheme />
      <Stack
        direction="column"
        component="main"
        sx={[
          {
            justifyContent: 'center',
            height: 'calc((1 - var(--template-frame-height, 0)) * 100%)',
            marginTop: 'max(40px - var(--template-frame-height, 0px), 0px)',
            minHeight: '100%',
          },
          (theme) => ({
            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              zIndex: -1,
              inset: 0,
              backgroundImage:
                'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))',
              backgroundRepeat: 'no-repeat',
              ...theme.applyStyles('dark', {
                backgroundImage:
                  'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
              }),
            },
          }),
        ]}
      >
        <Stack
          direction={{ xs: 'column-reverse', md: 'row' }}
          sx={{
            justifyContent: 'center',
            gap: { xs: 6, sm: 12 },
            p: 2,
            mx: 'auto',
          }}
        >
          <Stack
            direction={{ xs: 'column-reverse', md: 'row' }}
            sx={{
              justifyContent: 'center',
              gap: { xs: 6, sm: 12 },
              p: { xs: 2, sm: 4 },
              m: 'auto',
            }}
          >
            <Content />

         <SignInCard
  handleAuth={handleAuth}
  formState={formState}
  setFormState={setFormState}
  setName={setName}
  setUsername={setUsername}
  setPassword={setPassword}
/>

          </Stack>
        </Stack>
      </Stack>

                   <Snackbar
  open={open}
  autoHideDuration={4000}
  message={message}
/>

    </>
  );
}
