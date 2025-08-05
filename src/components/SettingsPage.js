// src/components/SettingsPage.jsx
import React, { useEffect, useState } from "react";
import { auth } from "../firebase";
import { updateProfile, sendPasswordResetEmail } from "firebase/auth";
// Hapus useNavigate jika tidak digunakan secara langsung di halaman ini
// import { useNavigate } from "react-router-dom"; 
import {
  Box,
  Typography,
  CircularProgress,
  Stack,
  TextField,
  Button,
  Paper,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  PersonOutline as PersonIcon,
  VpnKeyOutlined as PasswordIcon,
  // Hapus import ikon SuccessIcon dan ErrorIcon karena Alert menanganinya sendiri
  // CheckCircleOutline as SuccessIcon,
  // ErrorOutline as ErrorIcon,
} from "@mui/icons-material";

import Sidebar from "./Sidebar";
import appTheme from '../theme/appTheme';

function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success"); // 'success', 'error', 'warning', 'info'
  // Hapus deklarasi navigate jika tidak ada navigasi yang terjadi di sini
  // const navigate = useNavigate(); 

  useEffect(() => {
    setLoading(true);
    const user = auth.currentUser;
    if (user) {
      setAdminName(user.displayName || user.email || "Admin");
      setAdminEmail(user.email || "Tidak ada email");
      setLoading(false);
    } else {
      setError("Admin tidak terotentikasi.");
      setLoading(false);
    }
  }, []);

  const handleSaveProfile = async () => {
    setLoading(true);
    const user = auth.currentUser;
    if (user) {
      try {
        await updateProfile(user, { displayName: adminName });
        setSnackbarMessage("Profil berhasil diperbarui!");
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setSnackbarMessage(`Gagal memperbarui profil: ${err.message}`);
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
        setLoading(false);
      }
    }
  };

  const handleChangePassword = async () => {
    const user = auth.currentUser;
    if (user && user.email) {
      try {
        await sendPasswordResetEmail(auth, user.email);
        setSnackbarMessage("Tautan reset kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk atau folder spam Anda.");
        setSnackbarSeverity("info");
        setSnackbarOpen(true);
      } catch (err) {
        console.error("Error sending password reset email:", err);
        setSnackbarMessage(`Gagal mengirim tautan reset: ${err.message}. Pastikan email terdaftar dan koneksi internet baik.`);
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
      }
    } else {
      setSnackbarMessage("Tidak ada email admin yang terdaftar untuk mengirim tautan reset.");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", bgcolor: appTheme.palette.background.default }}><CircularProgress sx={{ color: appTheme.palette.primary.main }} /></Box>;
  if (error) return <Typography color="error" sx={{ p: 4, bgcolor: appTheme.palette.background.default, color: appTheme.palette.error.main }}>Error: {error}</Typography>;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: appTheme.palette.background.default }}>
      {/* Sidebar */}
      <Sidebar activePage="Pengaturan" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 4, ml: '250px', bgcolor: appTheme.palette.background.default }}>
        <Typography variant="h4" sx={{ mb: 4, color: appTheme.palette.text.secondary }}>
          Pengaturan Akun Admin
        </Typography>

        <Paper sx={{ p: 4, borderRadius: 3, bgcolor: appTheme.palette.background.paper, color: appTheme.palette.text.primary }}>
          <Stack spacing={3}>
            <Typography variant="h6" sx={{ color: appTheme.palette.primary.main }}>
              <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Profil Admin
            </Typography>
            <TextField
              label="Nama Admin"
              variant="outlined"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              fullWidth
              InputLabelProps={{ sx: { color: appTheme.palette.text.primary } }}
              InputProps={{ sx: { color: appTheme.palette.text.primary, '& fieldset': { borderColor: 'rgba(217, 217, 217, 0.3)' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                        borderColor: appTheme.palette.action.active,
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: appTheme.palette.action.active,
                    },
                },
              }}
            />
            <TextField
              label="Email"
              variant="outlined"
              value={adminEmail}
              fullWidth
              disabled
              InputLabelProps={{ sx: { color: appTheme.palette.text.primary } }}
              InputProps={{ sx: { color: appTheme.palette.text.primary, '& fieldset': { borderColor: 'rgba(217, 217, 217, 0.3)' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                        borderColor: 'rgba(217, 217, 217, 0.3)',
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: 'rgba(217, 217, 217, 0.3)',
                    },
                },
              }}
            />
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveProfile}
              sx={{ alignSelf: 'flex-start' }}
            >
              Simpan Perubahan
            </Button>

            <Typography variant="h6" sx={{ mt: 4, color: appTheme.palette.primary.main }}>
              <PasswordIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Keamanan Akun
            </Typography>
            <Button
              variant="outlined"
              color="error"
              onClick={handleChangePassword}
              sx={{ alignSelf: 'flex-start' }}
            >
              Ganti Kata Sandi
            </Button>
          </Stack>
        </Paper>
      </Box>

      {/* Snackbar untuk notifikasi */}
      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose}>
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default SettingsPage;