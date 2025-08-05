import React, { useState } from "react";
import { auth, db } from "../firebase";
import {
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";

// IMPOR KOMPONEN MUI
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Stack,
  Paper,
  IconButton,
  InputAdornment,
  Snackbar,
  Alert,
} from "@mui/material";

import { ThemeProvider } from '@mui/material/styles';

// IMPOR IKON MUI
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  // <<< TAMBAHKAN IKON BARU UNTUK BRANDING >>>
  ReportProblemOutlined as AppLogoIcon, // Atau GavelOutlined, ShieldOutlined
} from "@mui/icons-material";

// IMPOR TEMA
import appTheme from '../theme/appTheme';

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("error");

  const navigate = useNavigate();

  const checkIsAdmin = async (uid) => {
    const adminDocRef = doc(db, "admins", uid);
    const adminSnap = await getDoc(adminDocRef);
    if (adminSnap.exists()) {
      const data = adminSnap.data();
      return data.role === "admin";
    }
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSnackbarOpen(false);
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user) {
        setSnackbarMessage("Login Gagal: Gagal mendapatkan data user.");
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
        setLoading(false);
        return;
      }

      const isAdmin = await checkIsAdmin(user.uid);

      if (isAdmin) {
        setSnackbarMessage("Login Berhasil!");
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
        setTimeout(() => {
          navigate("/dashboard");
        }, 1000);
      } else {
        await auth.signOut();
        setSnackbarMessage("Login Gagal: Anda bukan admin dan tidak dapat mengakses halaman ini.");
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
      }
    } catch (err) {
      console.error("Login error:", err);
      let errorMessage = "Email atau password salah.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        errorMessage = "Email atau kata sandi tidak sesuai.";
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = "Format email tidak valid.";
      } else if (err.code === 'auth/user-disabled') {
        errorMessage = "Akun Anda telah dinonaktifkan.";
      }
      setSnackbarMessage(`Login Gagal: ${errorMessage}`);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  return (
    <ThemeProvider theme={appTheme}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          bgcolor: appTheme.palette.background.default,
          color: appTheme.palette.text.primary,
          p: 2,
        }}
      >
        <Paper
          elevation={5}
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 3,
            bgcolor: appTheme.palette.background.paper,
            color: appTheme.palette.text.primary,
            width: '100%',
            maxWidth: 450,
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
        >
          {/* <<< IDENTITAS WEBSITE/APLIKASI BARU >>> */}
          <Typography variant="h3" sx={{ mb: 2, color: appTheme.palette.primary.main, fontWeight: 700 }}>
            <AppLogoIcon sx={{ mr: 1, fontSize: 'inherit', verticalAlign: 'middle' }} />
            PungliReport
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, color: appTheme.palette.text.primary }}>
            Aplikasi Pelaporan Pungutan Liar
          </Typography>

          <Typography variant="h5" sx={{ mb: 4, color: appTheme.palette.text.secondary }}>
            Login Admin
          </Typography>

          <form onSubmit={handleSubmit}>
            <Stack spacing={3} sx={{ mb: 3 }}>
              <TextField
                label="Email"
                type="email"
                variant="outlined"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                required
                disabled={loading}
                InputLabelProps={{ sx: { color: appTheme.palette.text.primary } }}
                InputProps={{ sx: { color: appTheme.palette.text.primary, '& fieldset': { borderColor: 'rgba(217, 217, 217, 0.3)' } } }}
                sx={{
                    '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                            borderColor: appTheme.palette.action.active,
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: appTheme.palette.primary.main,
                        },
                    },
                }}
              />
              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                required
                disabled={loading}
                InputLabelProps={{ sx: { color: appTheme.palette.text.primary } }}
                InputProps={{
                  sx: { color: appTheme.palette.text.primary, '& fieldset': { borderColor: 'rgba(217, 217, 217, 0.3)' } },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        onMouseDown={(e) => e.preventDefault()}
                        edge="end"
                        sx={{ color: appTheme.palette.text.primary }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                    '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                            borderColor: appTheme.palette.action.active,
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: appTheme.palette.primary.main,
                        },
                    },
                }}
              />
            </Stack>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
              sx={{ py: 1.5 }}
            >
              {loading ? "Loading..." : "Login"}
            </Button>
          </form>

        </Paper>
      </Box>

      {/* Snackbar untuk notifikasi error/sukses */}
      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose}>
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default Login;