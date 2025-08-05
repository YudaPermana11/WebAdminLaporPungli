import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography, Stack, Paper, Button, Divider } from '@mui/material';
import {
  Dashboard as DashboardIcon,
  ListAlt as ListAltIcon,
  CheckCircle as CheckCircleIcon,
  PeopleAlt as PeopleAltIcon,
  Settings as SettingsIcon,
  ExitToApp as LogoutIcon,
} from "@mui/icons-material";
import { auth } from '../firebase'; // Import auth dari firebase
import { signOut } from 'firebase/auth'; // Import signOut
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import appTheme from '../theme/appTheme'; // Import tema dari file terpisah

function Sidebar({ activePage }) {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/login");
        } catch (err) {
            alert("Gagal logout: " + err.message);
        }
    };

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
        { name: 'Laporan Masuk', path: '/laporan-masuk', icon: <ListAltIcon /> },
        { name: 'Laporan Selesai', path: '/laporan-selesai', icon: <CheckCircleIcon /> },
        { name: 'Pengguna', path: '/pengguna', icon: <PeopleAltIcon /> },
        { name: 'Pengaturan', path: '/pengaturan', icon: <SettingsIcon /> },
    ];

    return (
        <Paper
            elevation={5}
            sx={{
                width: 250,
                bgcolor: appTheme.palette.background.paper, // Menggunakan warna dari appTheme
                color: appTheme.palette.text.primary, // Menggunakan warna dari appTheme
                py: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                borderRadius: 0,
                position: 'fixed',
                height: '100vh',
                overflowY: 'auto',
                zIndex: appTheme.zIndex.drawer + 1,
            }}
        >
            <Typography variant="h5" sx={{ mb: 5, color: appTheme.palette.primary.main, fontWeight: 700 }}>
                <Box component="span" sx={{ color: appTheme.palette.secondary.main }}><DashboardIcon sx={{mr:1}} /></Box> PungliReport
            </Typography>
            <Stack component="nav" sx={{ width: '100%' }}>
                {navItems.map((item) => (
                    <Button
                        key={item.name}
                        startIcon={item.icon}
                        component={Link}
                        to={item.path}
                        sx={{
                            py: 1.5,
                            px: 3,
                            color: activePage === item.name ? appTheme.palette.primary.main : appTheme.palette.text.primary,
                            bgcolor: activePage === item.name ? 'rgba(74, 144, 226, 0.1)' : 'transparent', // Warna aktif bisa disesuaikan lagi dari tema
                            justifyContent: 'flex-start',
                            borderRadius: 0,
                            borderLeft: activePage === item.name ? `5px solid ${appTheme.palette.primary.main}` : 'none',
                            '&:hover': {
                                bgcolor: activePage === item.name ? 'rgba(74, 144, 226, 0.2)' : 'rgba(253, 219, 58, 0.05)',
                                color: activePage === item.name ? appTheme.palette.primary.main : appTheme.palette.action.active,
                            }
                        }}
                    >
                        {item.name}
                    </Button>
                ))}
                <Box sx={{ flexGrow: 1 }} />
                <Divider sx={{ my: 2, bgcolor: 'rgba(255,255,255,0.1)' }} />
                <Button
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                        py: 1.5,
                        px: 3,
                        color: appTheme.palette.error.main,
                        justifyContent: 'flex-start',
                        borderRadius: 0,
                        '&:hover': {
                            bgcolor: 'rgba(255, 0, 77, 0.1)',
                            color: appTheme.palette.error.main
                        }
                    }}
                >
                    Logout
                </Button>
            </Stack>
        </Paper>
    );
}

export default Sidebar;