import { useState } from 'react';
import { useAuth } from '../../scenes/auth/AuthContext';
import {
  Box,
  Button,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import { tokens } from '../../theme';
import { mockDataTeam } from '../../data/mockData';

const LoginRegister = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  const { login } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    password: '',
  });
  const [registerError, setRegisterError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const registeredUsers = JSON.parse(Cookies.get('registeredUsers') || []);
      const allUsers = [...registeredUsers, ...mockDataTeam];
      const user = allUsers.find((u) => u.email === email);

      if (!user) {
        setLoginError('User not found.');
        return;
      }

      const isMockUser = mockDataTeam.some(u => u.email === email);
      const correctPassword = isMockUser ? 
        (user.access === 'admin' ? 'admin123' : 
         user.access === 'manager' ? 'manager123' : 'password') : 
        user.password;

      if (correctPassword !== password) {
        setLoginError('Incorrect password.');
        return;
      }

      if (user.access === 'admin' && password !== 'admin123') {
        setLoginError('Admins must log in with the admin password.');
        return;
      }
      if (user.access === 'manager' && password !== 'manager123') {
        setLoginError('Managers must log in with the manager password.');
        return;
      }

      login(email, password);
      Cookies.set('loggedInUser', JSON.stringify(user), { expires: 7 });

      if (user.access === 'manager') {
        navigate('/items');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setLoginError('Login failed. Please try again.');
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const { name, email, phone, age, password } = formData;

    if (!name || !email || !phone || !age || !password) {
      setRegisterError('All fields are required.');
      return;
    }

    let access;
    if (password === 'admin123') {
      access = 'admin';
    } else if (password === 'manager123') {
      access = 'manager';
    } else {
      setRegisterError('Password must be admin123 or manager123.');
      return;
    }

    const newUser = {
      name,
      email,
      phone,
      age: parseInt(age, 10),
      password,
      access,
    };

    const existingUsers = JSON.parse(Cookies.get('registeredUsers') || '[]');

    if (existingUsers.some((u) => u.email === email) || 
        mockDataTeam.some((u) => u.email === email)) {
      setRegisterError('Email already registered.');
      return;
    }

    const updatedUsers = [...existingUsers, newUser];
    Cookies.set('registeredUsers', JSON.stringify(updatedUsers), { expires: 7 });

    // Automatically log in the user
    login(email, password);
    Cookies.set('loggedInUser', JSON.stringify(newUser), { expires: 7 });

    // Redirect based on role
    if (access === 'manager') {
      navigate('/items');
    } else {
      navigate('/dashboard');
    }
  };

  const handleRegisterChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Box
      sx={{
        height: '100vh',
        background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        px: 2,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 450,
          backdropFilter: 'blur(20px)',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '20px',
          padding: 5,
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        }}
      >
        <Typography
          variant="h3"
          align="center"
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(to right, #60a5fa, #4f46e5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1,
          }}
        >
          {isLogin ? 'Login' : 'Register'}
        </Typography>

        <Typography align="center" color="#cbd5e1" mb={4}>
          {isLogin
            ? 'Welcome back! Enter your credentials to continue.'
            : 'Create a new account to get started.'}
        </Typography>

        {isLogin ? (
          <Box
            component="form"
            onSubmit={handleLogin}
            display="flex"
            flexDirection="column"
            gap={3}
          >
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            {loginError && (
              <Typography color="error" align="center">
                {loginError}
              </Typography>
            )}
            <Button
              type="submit"
              variant="contained"
              sx={{
                background: 'linear-gradient(to right, #4f46e5, #60a5fa)',
                color: 'white',
                fontWeight: 600,
              }}
            >
              Login
            </Button>
          </Box>
        ) : (
          <Box
            component="form"
            onSubmit={handleRegister}
            display="flex"
            flexDirection="column"
            gap={2}
          >
            <TextField
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleRegisterChange}
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            <TextField
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleRegisterChange}
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            <TextField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleRegisterChange}
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            <TextField
              label="Age"
              name="age"
              type="number"
              value={formData.age}
              onChange={handleRegisterChange}
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleRegisterChange}
              fullWidth
              variant="filled"
              InputLabelProps={{ style: { color: '#cbd5e1' } }}
              InputProps={{
                style: { color: '#fff', backgroundColor: '#1e293b' },
              }}
            />
            {registerError && (
              <Typography color="error" variant="body2">
                {registerError}
              </Typography>
            )}
            <Button
              type="submit"
              variant="contained"
              sx={{
                background: 'linear-gradient(to right, #4f46e5, #60a5fa)',
                color: 'white',
                fontWeight: 600,
              }}
            >
              Register
            </Button>
          </Box>
        )}

        <Typography align="center" color="#cbd5e1" mt={3}>
          {isLogin ? 'New here?' : 'Already a member?'}{' '}
          <Typography
            component="span"
            onClick={() => setIsLogin(!isLogin)}
            sx={{
              color: '#60a5fa',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
              ml: 1,
            }}
          >
            {isLogin ? 'Register now' : 'Login instead'}
          </Typography>
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginRegister;
