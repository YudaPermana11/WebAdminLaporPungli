// src/components/UsersPage.jsx
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
// import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

import Sidebar from "./Sidebar";
import appTheme from '../theme/appTheme';

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  // const navigate = useNavigate();

  const [thirtyDaysAgo, setThirtyDaysAgo] = useState(new Date());

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  useEffect(() => {
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - 30);
    setThirtyDaysAgo(dateLimit);

    setLoading(true);
    setError(null);

    const usersRef = collection(db, "users");
    // MODIFIKASI PENTING DI SINI: Fetch semua user, hanya urutkan berdasarkan created_at
    // Filter active/inactive akan dilakukan di frontend
    const q = query(usersRef, orderBy("created_at", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const fetchedUsers = [];
        querySnapshot.forEach((doc) => {
          const d = doc.data();
          fetchedUsers.push({ id: doc.id, ...d });
        });

        setUsers(fetchedUsers); // Set semua user yang di-fetch
        setLoading(false);
        setPage(0); 
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []); // Dependensi kosong, fetch sekali saja, filter di frontend

  // Filter users di frontend berdasarkan searchTerm DAN statusFilter
  const filteredUsers = users.filter((user) => {
    const matchesSearchTerm = 
      (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.phone_number && user.phone_number.toLowerCase().includes(searchTerm.toLowerCase()));

    const isUserActive = user.lastActiveAt && user.lastActiveAt.toDate() >= thirtyDaysAgo;
    
    let matchesStatusFilter = true; // Default: true, unless specified
    if (statusFilter === "active") {
      matchesStatusFilter = isUserActive;
    } else if (statusFilter === "inactive") {
      matchesStatusFilter = !isUserActive;
    }

    return matchesSearchTerm && matchesStatusFilter;
  });


  const paginatedUsers = filteredUsers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const exportCSV = (data) => {
    if (!data || data.length === 0) {
      alert("Tidak ada data pengguna untuk diexport.");
      return;
    }

    const csvHeaders = ['id', 'name', 'email', 'phone_number', 'created_at', 'lastActiveAt', 'gender', 'date_of_birth'];
    const csvRows = [];
    csvRows.push(csvHeaders.join(","));

    data.forEach((item) => {
      const values = csvHeaders.map((header) => {
        let val = item[header];
        if (val && typeof val === "object") {
          if (val.toDate) {
            val = val.toDate().toISOString();
          } else {
            val = JSON.stringify(val);
          }
        }
        const escaped = (val != null ? String(val) : "").replace(/"/g, '""');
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
    a.setAttribute("download", "data_pengguna.csv");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const [openDetailModal, setOpenDetailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const handleOpenDetailModal = (user) => {
    setSelectedUser(user);
    setOpenDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setOpenDetailModal(false);
    setSelectedUser(null);
  };

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height:"100vh", bgcolor: appTheme.palette.background.default }}><CircularProgress sx={{ color: appTheme.palette.primary.main }} /></Box>;
  if (error) return <Typography color="error" sx={{ p: 4, bgcolor: appTheme.palette.background.default, color: appTheme.palette.error.main }}>Error: {error}</Typography>;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: appTheme.palette.background.default }}>
      {/* Sidebar */}
      <Sidebar activePage="Pengguna" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 4, ml: '250px', bgcolor: appTheme.palette.background.default }}>
        <Typography variant="h4" sx={{ mb: 4, color: appTheme.palette.text.secondary }}>
          Manajemen Pengguna
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <TextField
            label="Cari Nama, Email, No. Telepon"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: appTheme.palette.text.primary }} />
                </InputAdornment>
              ),
              sx: { color: appTheme.palette.text.primary, borderRadius: 2, '& fieldset': { borderColor: 'rgba(217, 217, 217, 0.3)' } }
            }}
            InputLabelProps={{
              sx: { color: appTheme.palette.text.primary }
            }}
            sx={{
                width: { xs: '100%', sm: '40%' },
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
          <Stack direction="row" spacing={2} alignItems="center">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 150, '.MuiOutlinedInput-notchedOutline': { borderColor: appTheme.palette.text.primary } }}
              size="small"
              displayEmpty
            >
              <MenuItem value="all">Semua Pengguna</MenuItem>
              <MenuItem value="active">Pengguna Aktif</MenuItem>
              <MenuItem value="inactive">Pengguna Tidak Aktif</MenuItem>
            </Select>
            <Button
              variant="contained"
              color="primary"
              startIcon={<DownloadIcon />}
              onClick={() => exportCSV(filteredUsers)}
            >
              Export CSV
            </Button>
          </Stack>
        </Stack>

        {filteredUsers.length === 0 ? (
          <Typography sx={{ mt: 4, color: appTheme.palette.text.primary }}>
            Tidak ada pengguna ditemukan.
          </Typography>
        ) : (
          <Paper sx={{ mt: 3, borderRadius: 3, bgcolor: appTheme.palette.background.paper }}>
            <TableContainer>
              <Table stickyHeader aria-label="daftar pengguna table">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Nama</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Email</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Status</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Terakhir Aktif</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Tanggal Daftar</TableCell>
                    <TableCell align="center" sx={{ color: appTheme.palette.text.primary }}>Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedUsers.map((user) => {
                    const isUserActive = user.lastActiveAt && user.lastActiveAt.toDate() >= thirtyDaysAgo;
                    return (
                      <TableRow
                        key={user.id}
                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                      >
                        <TableCell sx={{ color: appTheme.palette.text.primary }}>{(user.name ? user.name.toUpperCase() :null) || user.email || user.id.substring(0,7) + '...'}</TableCell>
                        <TableCell sx={{ color: appTheme.palette.text.primary }}>{user.email || 'N/A'}</TableCell>
                        <TableCell sx={{ color: appTheme.palette.text.primary }}>
                          <Box component="span" sx={{
                              fontWeight: 600,
                              color: isUserActive ? appTheme.palette.success.main : appTheme.palette.warning.main
                          }}>
                                {isUserActive ? 'Aktif' : 'Tidak Aktif'}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: appTheme.palette.text.primary }}>{user.lastActiveAt?.toDate().toLocaleString() || 'Belum ada aktivitas'}</TableCell>
                        <TableCell sx={{ color: appTheme.palette.text.primary }}>{user.created_at?.toDate().toLocaleString() || 'N/A'}</TableCell>
                        <TableCell align="center">
                          <Button
                            variant="outlined"
                            size="small"
                            sx={{
                                color: appTheme.palette.action.active,
                                borderColor: appTheme.palette.action.active,
                                '&:hover': {
                                    backgroundColor: 'rgba(253, 219, 58, 0.1)',
                                    borderColor: appTheme.palette.action.active,
                                }
                            }}
                            onClick={() => handleOpenDetailModal(user)}
                            startIcon={<VisibilityIcon />}
                          >
                            Lihat Detail
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            {/* Pagination Component */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredUsers.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{
                color: appTheme.palette.text.primary,
                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                  color: appTheme.palette.text.secondary,
                },
                '.MuiTablePagination-select, .MuiTablePagination-actions': {
                  color: appTheme.palette.text.primary,
                },
                '.MuiSvgIcon-root': {
                  color: appTheme.palette.text.primary,
                },
              }}
            />
          </Paper>
        )}
      </Box>

      {/* MODAL DETAIL PENGGUNA */}
      <Dialog
        open={openDetailModal}
        onClose={handleCloseDetailModal}
        PaperProps={{
          sx: {
            bgcolor: appTheme.palette.background.paper,
            color: appTheme.palette.text.primary,
            borderRadius: 3,
            width: '100%',
            maxWidth: '500px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
          }
        }}
      >
        <DialogTitle sx={{ color: appTheme.palette.text.secondary, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Detail Pengguna
          <Button
            onClick={handleCloseDetailModal}
            sx={{ color: appTheme.palette.text.primary, minWidth: 0, padding: '8px' }}
          >
            <CloseIcon />
          </Button>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: appTheme.palette.divider }}>
          {selectedUser ? (
            <Stack spacing={2}>
              {/* {selectedUser.photoURL && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                  <Avatar src={selectedUser.photoURL} sx={{ width: 80, height: 80 }} />
                </Box>
              )} */}
              <Typography variant="body1">
                <strong>Nama:</strong> {selectedUser.name || 'N/A'}
              </Typography>
              <Typography variant="body1"> 
                <strong>NIM:</strong> {selectedUser.nim || 'N/A'}
              </Typography>
              <Typography variant="body1">
                <strong>Email:</strong> {selectedUser.email || 'N/A'}
              </Typography>
              <Typography variant="body1">
                <strong>Nomor Telepon:</strong> {selectedUser.phone_number || 'N/A'}
              </Typography>
              <Typography variant="body1">
                <strong>Jenis Kelamin:</strong> {selectedUser.gender || 'N/A'}
              </Typography>
              <Typography variant="body1">
                <strong>Tanggal Lahir:</strong> {selectedUser.date_of_birth || 'N/A'}
              </Typography>
              <Typography variant="body1">
                <strong>Status Akun:</strong> {" "}
                <Box component="span" sx={{
                  fontWeight: 600,
                  color: selectedUser.lastActiveAt && selectedUser.lastActiveAt.toDate() >= thirtyDaysAgo
                    ? appTheme.palette.success.main
                    : appTheme.palette.warning.main
                }}>
                  {selectedUser.lastActiveAt && selectedUser.lastActiveAt.toDate() >= thirtyDaysAgo ? 'Aktif' : 'Tidak Aktif'}
                </Box>
              </Typography>
              <Typography variant="body1">
                <strong>Terakhir Aktif:</strong> {selectedUser.lastActiveAt?.toDate().toLocaleString() || 'Belum ada aktivitas'}
              </Typography>
              <Typography variant="body1">
                <strong>Tanggal Daftar:</strong> {selectedUser.created_at?.toDate().toLocaleString() || 'N/A'}
              </Typography>
            </Stack>
          ) : (
            <Typography>Memuat detail pengguna...</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetailModal} color="primary" variant="outlined">
            Tutup
          </Button>
          {/* {selectedUser && (
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                // navigate(`/users/${selectedUser.id}/reports`);
                alert(`Redirect ke laporan pengguna ${selectedUser.name}`);
                handleCloseDetailModal();
              }}
            >
              Lihat Semua Laporan Pengguna Ini
            </Button>
          )} */}
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default UsersPage;