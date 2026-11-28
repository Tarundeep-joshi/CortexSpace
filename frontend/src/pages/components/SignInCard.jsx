import * as React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiCard from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

import ForgotPassword from './ForgotPassword';
import { GoogleIcon, FacebookIcon, SitemarkIcon } from './CustomIcons';

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',

  [theme.breakpoints.up('sm')]: {
    width: '450px',
  },

  ...theme.applyStyles('dark', {
    boxShadow:
      'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
  }),
}));

export default function SignInCard({
  handleAuth,
  formState,
  setFormState,
  setName,
  setUsername,
  setPassword,
}) {

  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState('');

  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState('');

  const [open, setOpen] = React.useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const validateInputs = () => {
    const email = document.getElementById('email');
    const password = document.getElementById('password');

    let isValid = true;

    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      setEmailError(true);
      setEmailErrorMessage('Please enter a valid email address.');
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage('');
    }

    if (!password.value || password.value.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage(
        'Password must be at least 6 characters long.'
      );
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }

    return isValid;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateInputs()) {
      return;
    }

    handleAuth();
  };

  return (
    <Card variant="outlined">

      {/* Mobile Logo */}
      <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
        <SitemarkIcon />
      </Box>

      {/* Heading */}
      <Typography
        component="h1"
        variant="h4"
        sx={{
          width: '100%',
          fontSize: 'clamp(2rem, 10vw, 2.15rem)',
        }}
      >
        {formState === 0 ? 'Sign In' : 'Sign Up'}
      </Typography>

      {/* Form */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          gap: 2,
        }}
      >

        {/* Full Name - Only Sign Up */}
        {formState === 1 && (
          <FormControl>
            <FormLabel htmlFor="name">
              Full Name
            </FormLabel>

            <TextField
              id="name"
              name="name"
              placeholder="Your Full Name"
              required
              fullWidth
              variant="outlined"
              onChange={(e) => setName(e.target.value)}
            />
          </FormControl>
        )}

        {/* Email */}
        <FormControl>
          <FormLabel htmlFor="email">
            Email
          </FormLabel>

          <TextField
            error={emailError}
            helperText={emailErrorMessage}
            id="email"
            type="email"
            name="email"
            placeholder="your@email.com"
            autoComplete="email"
            required
            fullWidth
            variant="outlined"
            onChange={(e) => {
              setUsername(e.target.value);
              setEmailError(false);
              setEmailErrorMessage('');
            }}
          />
        </FormControl>

        {/* Password */}
        <FormControl>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <FormLabel htmlFor="password">
              Password
            </FormLabel>

            <Link
              component="button"
              type="button"
              onClick={handleClickOpen}
              variant="body2"
              sx={{
                alignSelf: 'baseline',
              }}
            >
              Forgot your password?
            </Link>
          </Box>

          <TextField
            error={passwordError}
            helperText={passwordErrorMessage}
            name="password"
            placeholder="••••••"
            type="password"
            id="password"
            autoComplete="current-password"
            autoFocus
            required
            fullWidth
            variant="outlined"
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordError(false);
              setPasswordErrorMessage('');
            }}
            color={passwordError ? 'error' : 'primary'}
          />
        </FormControl>

        {/* Remember Me */}
        <FormControlLabel
          control={
            <Checkbox
              value="remember"
              color="primary"
            />
          }
          label="Remember me"
        />

        {/* Forgot Password */}
        <ForgotPassword
          open={open}
          handleClose={handleClose}
        />

        {/* Main Button */}
        <Button
          type="submit"
          fullWidth
          variant="contained"
        >
          {formState === 0 ? 'Sign In' : 'Register'}
        </Button>

        {/* Sign Up Link */}
        <Typography sx={{ textAlign: 'center' }}>
          Don&apos;t have an account?{' '}

          <Link
            component="button"
            type="button"
            onClick={() => setFormState(1)}
            variant="body2"
            sx={{
              alignSelf: 'center',
            }}
          >
            Sign Up
          </Link>
        </Typography>

      </Box>

      {/* Divider */}
      <Divider>or</Divider>

      {/* Social Login */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >

        <Button
          fullWidth
          variant="outlined"
          onClick={() => alert('Sign in with Google')}
          startIcon={<GoogleIcon />}
        >
          Sign in with Google
        </Button>

        <Button
          fullWidth
          variant="outlined"
          onClick={() => alert('Sign in with Facebook')}
          startIcon={<FacebookIcon />}
        >
          Sign in with Facebook
        </Button>

      </Box>

    </Card>
  );
}