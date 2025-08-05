import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from '@mui/material/styles'; // Import ThemeProvider

// Import tema yang sudah Anda buat
import appTheme from './theme/appTheme';

// Import komponen-komponen utama Anda
// Pilih satu nama konsisten untuk Login/LoginPage, misal: LoginPage
import LoginPage from "./components/Login"; // Asumsi ini adalah komponen login Anda
import Dashboard from "./components/Dashboard";
import DetailLaporan from "./components/DetailLaporan";
import PrivateRoute from "./components/PrivateRoute"; // Pastikan PrivateRoute Anda berfungsi dengan baik
import Logout from './components/Logout';
import StatistikLaporan from './components/StatistikLaporan';
import IncomingReportsPage from './components/IncomingReportsPage'; // <<< Import halaman Laporan Masuk yang baru dibuat
import CompletedReportsPage from './components/CompletedReportsPage'; // <<< Siap untuk halaman Laporan Selesai
import UsersPage from './components/UsersPage'; // <<< Siap untuk halaman Pengguna
import SettingsPage from './components/SettingsPage'; // <<< Siap untuk halaman Pengaturan

function App() {
  return (
    <Router>
      {/* Bungkus seluruh aplikasi dengan ThemeProvider */}
      <ThemeProvider theme={appTheme}>
        <Routes>
          {/* Rute Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rute yang dilindungi PrivateRoute */}
          <Route 
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/statistik"
            element={
              <PrivateRoute>
                <StatistikLaporan/>
              </PrivateRoute>
            }
          />
          <Route
            path="/detail/:userId/:laporanId" // Pastikan parameter ID sesuai
            element={
              <PrivateRoute>
                <DetailLaporan />
              </PrivateRoute>
            }
          />
          <Route
            path="/logout"
            element={
              <PrivateRoute>
                <Logout />
              </PrivateRoute>
            }
          />
          
          {/* Rute halaman navigasi sidebar */}
          <Route
            path="/laporan-masuk"
            element={
              <PrivateRoute> {/* Asumsi halaman ini juga perlu dilindungi */}
                <IncomingReportsPage />
              </PrivateRoute>
            }
          />
          {/* Tambahkan rute untuk halaman-halaman lain saat Anda membuatnya: */}
          <Route
            path="/laporan-selesai"
            element={
              <PrivateRoute>
                <CompletedReportsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/pengguna"
            element={
              <PrivateRoute>
                <UsersPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/pengaturan"
            element={
              <PrivateRoute>
                <SettingsPage />
              </PrivateRoute>
            }
          />

          {/* Fallback route: Redirect ke halaman login jika tidak ada rute yang cocok */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </ThemeProvider>
    </Router>
  );
}

export default App;