// src/components/Dashboard.jsx

// KELOMPOK 1: React dan hook-nya
import React, { useEffect, useState } from "react";
// KELOMPOK 2: Firebase
import { db } from "../firebase";
import {
  collection,
  collectionGroup,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
// KELOMPOK 3: React Router DOM
import { useNavigate } from "react-router-dom";
// KELOMPOK 4: Material-UI Core Components
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Stack,
  Grid,
  Pagination, // Import Pagination
} from "@mui/material";

// KELOMPOK 5: Material-UI Styling dan Theme
import { ThemeProvider } from "@mui/material/styles"; 
import appTheme from '../theme/appTheme';

// KELOMPOK 6: Material-UI Icons
import {
  InfoOutlined as InfoIcon,
  HourglassEmptyOutlined as HourglassIcon,
  CheckCircleOutlineOutlined as DoneIcon,
  GroupOutlined as GroupIcon,
  Download as DownloadIcon,
  PersonAddAltOutlined as NewUserIcon,
  CancelOutlined as CancelIcon,
} from "@mui/icons-material";

// KELOMPOK 7: Charting Libraries
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

// KELOMPOK 8: Komponen Lokal
import Sidebar from "./Sidebar"; 

ChartJS.register(ArcElement, Tooltip, Legend);


function Dashboard() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("Laporan telah dibuat");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [jumlahLaporan, setJumlahLaporan] = useState({
    "Laporan telah dibuat": 0,
    Diproses: 0,
    Selesai: 0,
    "Tidak Diproses": 0, // MODIFIKASI: Tambahkan status baru
  });

  const [activeUsersCount, setActiveUsersCount] = useState(0);
  const [newUsersCount, setNewUsersCount] = useState(0);

  // === State untuk Pagination ===
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Jumlah laporan per halaman

  // Hitung total halaman
  const totalPages = Math.ceil(laporan.length / itemsPerPage);

  // Hitung index awal dan akhir laporan yang akan ditampilkan di halaman saat ini
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = laporan.slice(indexOfFirstItem, indexOfLastItem);

  // Handler perubahan halaman
  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };
  // =================================================

  const chartDataStatus = {
    labels: ["Laporan telah dibuat", "Diproses", "Selesai", "Tidak Diproses"], // MODIFIKASI: Tambahkan label
    datasets: [
      {
        data: [
          jumlahLaporan["Laporan telah dibuat"],
          jumlahLaporan.Diproses,
          jumlahLaporan.Selesai,
          jumlahLaporan["Tidak Diproses"], // MODIFIKASI: Tambahkan data
        ],
        backgroundColor: [
            appTheme.palette.info.main, // Merah untuk "Laporan telah dibuat"
            appTheme.palette.warning.main, // Biru untuk "Diproses"
            appTheme.palette.success.main, // Hijau untuk "Selesai"
            appTheme.palette.error.main, // MODIFIKASI: Warna untuk "Tidak Diproses" (misal: abu-abu gelap)
        ],
        hoverOffset: 15,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          font: {
            family: "Poppins",
            size: 13,
          },
          color: appTheme.palette.text.primary,
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed !== null) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const value = context.parsed;
              const percentage = ((value / total) * 100).toFixed(1);
              label += `${value} (${percentage}%)`;
            }
            return label;
          },
        },
        bodyFont: {
            family: 'Poppins'
        },
        titleFont: {
            family: 'Poppins'
        }
      },
    },
  };

  useEffect(() => {
    setLoading(true);
    setError(null);

    const q = query(
      collectionGroup(db, "user_laporan"),
      where("status", "==", statusFilter),
      orderBy("created_at", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const data = [];
        querySnapshot.forEach((doc) => {
          const d = doc.data();
          data.push({ id: doc.id, userId: doc.ref.parent.parent.id, ...d });
        });
        setLaporan(data);
        setLoading(false);
        setCurrentPage(1); // Reset halaman ke 1 setiap kali filter berubah
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [statusFilter]);

  useEffect(() => {
    setError(null);

    const q = query(collectionGroup(db, "user_laporan"));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const counts = {
          "Laporan telah dibuat": 0,
          Diproses: 0,
          Selesai: 0,
          "Tidak Diproses": 0, // MODIFIKASI: Tambahkan status baru
        };
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.status && counts.hasOwnProperty(data.status)) {
            counts[data.status]++; // Menghitung berdasarkan status
          }
        });
        setJumlahLaporan(counts); // Update state dengan jumlah terbaru
      },
      (error) => setError(error.message)
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchUserStats = () => {
      const usersRef = collection(db, "users");

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const qActiveUsers = query(usersRef, where("lastActiveAt", ">=", thirtyDaysAgo));
      const unsubscribeActive = onSnapshot(qActiveUsers, (snapshot) => {
        setActiveUsersCount(snapshot.size);
      }, (error) => {
        console.error("Error fetching active users:", error);
      });

      const thirtyDaysAgoForNewUsers = new Date();
      thirtyDaysAgoForNewUsers.setDate(thirtyDaysAgoForNewUsers.getDate() - 30);
      const qNewUsers = query(usersRef, where("created_at", ">=", thirtyDaysAgoForNewUsers));
      const unsubscribeNew = onSnapshot(qNewUsers, (snapshot) => {
        setNewUsersCount(snapshot.size);
      }, (error) => {
        console.error("Error fetching new users:", error);
      });

      return () => {
        unsubscribeActive();
        unsubscribeNew();
      };
    };

    fetchUserStats();
  }, []);

  const exportCSV = (data) => {
    if (!data || data.length === 0) {
      alert("Tidak ada data untuk diexport.");
      return;
    }

    const headers = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(headers.join(","));

    data.forEach((item) => {
      const values = headers.map((header) => {
        let val = item[header];
        if (val && typeof val === "object" && val.toDate) {
          val = val.toDate().toISOString();
        }
        const escaped = ("" + val).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(","));
    });

    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("hidden", "");
    a.setAttribute("href", url);
    a.setAttribute("download", "laporan.csv");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading) return <Box display="flex" justifyContent="center" alignItems="center" height="100vh" bgcolor={appTheme.palette.background.default}><CircularProgress sx={{ color: appTheme.palette.primary.main }} /></Box>;
  if (error) return <Typography color="error" sx={{ p: 4, bgcolor: appTheme.palette.background.default, color: appTheme.palette.error.main }}>Error: {error}</Typography>;

  return (
    <ThemeProvider theme={appTheme}>
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: appTheme.palette.background.default }}>
        {/* Sidebar Komponen Terpisah */}
        <Sidebar activePage="Dashboard" />

        {/* Main Content */}
        <Box component="main" sx={{ flexGrow: 1, p: 4, bgcolor: appTheme.palette.background.default, ml: '250px' }}>
          {/* Top Bar */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4, pb: 2, borderBottom: '1px solid', borderColor: appTheme.palette.divider || 'rgba(217, 217, 217, 0.1)' }}>
            <Typography variant="h5" color={appTheme.palette.primary.main}>
              Halo, Admin!
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: 150, '.MuiOutlinedInput-notchedOutline': { borderColor: appTheme.palette.text.primary } }}
                size="small"
                displayEmpty
              >
                <MenuItem value="Laporan telah dibuat">Filter: Laporan Baru</MenuItem>
                <MenuItem value="Diproses">Filter: Diproses</MenuItem>
                <MenuItem value="Selesai">Filter: Selesai</MenuItem>
                {/* MODIFIKASI: Tambahkan opsi filter "Tidak Diproses" */}
                <MenuItem value="Tidak Diproses">Filter: Tidak Diproses</MenuItem>
              </Select>
              <Typography variant="caption" color="text.primary">
                Diperbarui: {new Date().toLocaleString('id-ID', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </Typography>
            </Stack>
          </Stack>

          <Typography variant="h4" gutterBottom sx={{ mb: 4, color: appTheme.palette.primary.main }}>
            Ringkasan Statistik Laporan Pungli
          </Typography>


          {/* Chart Section - HANYA ADA SATU CHART PIE dan SATU KARTU STATISTIK */}
          {/* Posisi kartu diagram pie dan pengguna baru di tengah */}
          <Grid container spacing={10} sx={{ mb: 5, justifyContent: 'center' }}>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', p: 2 }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>Distribusi Laporan Berdasarkan Status</Typography>
                  <Box sx={{ width: '80%', height: '80%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Pie data={chartDataStatus} options={chartOptions} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            {/* KPI Pengguna Baru */}
            <Grid item xs={12} md={6}>
              <Card sx={{
                height: 350,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                p: 3
              }}>
                <CardContent sx={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  p: 0,
                  '&:last-child': { pb: 0 }
                }}>
                  <Box sx={{ bgcolor: appTheme.palette.secondary.main + '22', p: 4, borderRadius: '50%', mb: 3 }}>
                    <NewUserIcon sx={{ color: appTheme.palette.secondary.main, fontSize: 80 }} />
                  </Box>
                  <Typography variant="h6" color="text.primary" sx={{ mb: 1, textAlign: 'center' }}>Pengguna Baru Dalam 30 Hari Terakhir</Typography>
                  <Typography variant="h3" color="text.primary" sx={{ fontWeight: 700, mb: 1 }}>{newUsersCount}</Typography>
                  {/* <Typography variant="caption" color="success.main" sx={{ mt: 1 }}>+X% dari periode sebelumnya</Typography> */}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Ringkasan KPI Laporan */}
          <Grid container spacing={3} sx={{ mb: 5 }} alignItems="stretch" justifyContent="center">
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, height: '70%' }}>
                <Box sx={{ bgcolor: appTheme.palette.info.main + '22', p: 2, borderRadius: '50%', mr: 2 }}>
                  <InfoIcon color="info" sx={{ fontSize: 40 }} />
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 0, '&:last-child': { pb: 0 } }}>
                  <Typography variant="body2" color="text.primary">Total Laporan Masuk</Typography>
                  <Typography variant="h5" color="text.primary">{jumlahLaporan["Laporan telah dibuat"] + jumlahLaporan.Diproses + jumlahLaporan.Selesai}</Typography>
                  {/* <Typography variant="caption" color="success.main">+8% dari bulan lalu</Typography> */}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, height: '70%' }}>
                <Box sx={{ bgcolor: appTheme.palette.warning.main + '22', p: 2, borderRadius: '50%', mr: 2 }}>
                  <HourglassIcon sx={{ color: appTheme.palette.warning.main, fontSize: 40 }} />
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 0, '&:last-child': { pb: 0 } }}>
                  <Typography variant="body2" color="text.primary">Laporan Dalam Proses</Typography>
                  <Typography variant="h5" color="text.primary">{jumlahLaporan.Diproses}</Typography>
                  {/* <Typography variant="caption" color="error.main">-2% dari bulan lalu</Typography> */}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, height: '70%' }}>
                <Box sx={{ bgcolor: appTheme.palette.success.main + '22', p: 2, borderRadius: '50%', mr: 2 }}>
                  <DoneIcon sx={{ color: appTheme.palette.success.main, fontSize: 40 }} />
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 0, '&:last-child': { pb: 0 } }}>
                  <Typography variant="body2" color="text.primary">Laporan Selesai</Typography>
                  <Typography variant="h5" color="text.primary">{jumlahLaporan.Selesai}</Typography>
                  {/* <Typography variant="caption" color="success.main">+15% dari bulan lalu</Typography> */}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, height: '70%' }}>
                <Box sx={{ bgcolor: appTheme.palette.success.main + '22', p: 2, borderRadius: '50%', mr: 2 }}>
                  <CancelIcon sx={{ color: appTheme.palette.error.main, fontSize: 40 }} />
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 0, '&:last-child': { pb: 0 } }}>
                  <Typography variant="body2" color="text.primary">Tidak Diproses</Typography>
                  <Typography variant="h5" color="text.primary">{jumlahLaporan["Tidak Diproses"]}</Typography>
                  {/* <Typography variant="caption" color="success.main">+15% dari bulan lalu</Typography> */}
                </CardContent>
              </Card>
            </Grid>

            {/* KPI PENGGUNA AKTIF - DATA DINAMIS */}
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ display: 'flex', alignItems: 'center', p: 2, height: '70%' }}>
                <Box sx={{ bgcolor: '#8e44ad22', p: 2, borderRadius: '50%', mr: 2 }}>
                  <GroupIcon sx={{ color: '#8e44ad', fontSize: 40 }} />
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 0, '&:last-child': { pb: 0 } }}>
                  <Typography variant="body2" color="text.primary">Pengguna Aktif Aplikasi</Typography>
                  <Typography variant="h5" color="text.primary">{activeUsersCount}</Typography>
                  {/* <Typography variant="caption" color="success.main">+5% dari bulan lalu</Typography> */}
                </CardContent>
              </Card>
            </Grid>
          </Grid>


          {/* Daftar laporan */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Typography variant="h5" color="text.primary">Daftar Laporan ({statusFilter})</Typography>
            <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => exportCSV(laporan)}>
              Export CSV
            </Button>
          </Stack>
          {laporan.length === 0 ? (
            <Typography color="text.primary" sx={{ mt: 2 }}>Tidak ada laporan dengan status ini.</Typography>
          ) : (
            <>
              {/* MODIFIKASI: Menggunakan Stack untuk tata letak list ke bawah */}
              <Stack spacing={2}> {/* spacing={2} akan memberikan jarak vertikal antar laporan */}
                {currentItems.map((lap) => (
                  <Card
                    key={lap.id}
                    variant="outlined"
                    sx={{ cursor: "pointer", width: '100%', minHeight: 100 }} // MODIFIKASI: minHeight diperkecil ke 100
                    onClick={() => navigate(`/detail/${lap.userId}/${lap.id}`)}
                  >
                    <CardContent>
                      <Typography variant="h6" component="div">
                        {lap.judul}
                      </Typography>
                      <Typography color="text.primary" sx={{ mb: 1.5 }}>
                        Status: <Box component="span" sx={{
                            fontWeight: 600,
                            color: lap.status === 'Laporan telah dibuat' ? appTheme.palette.warning.main :
                                  lap.status === 'Diproses' ? appTheme.palette.info.main :
                                  appTheme.palette.success.main
                        }}> {lap.status}</Box>
                      </Typography>
                      <Typography variant="body2" color="text.primary">
                        {lap.deskripsi && lap.deskripsi.length > 150 // MODIFIKASI: Batas pemotongan deskripsi diperkecil
                            ? `${lap.deskripsi.substring(0, 150)}...`
                            : lap.deskripsi}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                    sx={{
                      '& .MuiPaginationItem-root': {
                        color: appTheme.palette.text.primary,
                      },
                      '& .MuiPaginationItem-root.Mui-selected': {
                        bgcolor: appTheme.palette.primary.main,
                        color: appTheme.palette.primary.contrastText,
                      },
                      '& .MuiPaginationItem-root.Mui-selected:hover': {
                        bgcolor: appTheme.palette.primary.dark,
                      },
                    }}
                  />
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default Dashboard;