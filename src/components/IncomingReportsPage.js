import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collectionGroup,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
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
  TablePagination, // Import TablePagination
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";

// Impor sidebar dan theme dari lokasi yang benar
import Sidebar from "./Sidebar";
import appTheme from '../theme/appTheme';

function IncomingReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // === State untuk Pagination (MODIFIKASI BARU) ===
  const [page, setPage] = useState(0); // Halaman saat ini, berbasis 0
  const [rowsPerPage, setRowsPerPage] = useState(10); // Jumlah baris per halaman

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Kembali ke halaman pertama setiap kali rowsPerPage berubah
  };
  // =================================================

  useEffect(() => {
    setLoading(true);
    setError(null);

    const q = query(
      collectionGroup(db, "user_laporan"),
      where("status", "==", "Laporan telah dibuat"),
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
        setReports(data);
        setLoading(false);
        setPage(0); // Reset halaman ke 0 saat data laporan baru di-fetch
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredReports = reports.filter((report) =>
    report.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (report.userId && report.userId.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // === Logika Pemotongan Data untuk Pagination (MODIFIKASI) ===
  const paginatedReports = filteredReports.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  // ============================================================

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


  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", bgcolor: appTheme.palette.background.default }}><CircularProgress sx={{ color: appTheme.palette.primary.main }} /></Box>;
  if (error) return <Typography color="error" sx={{ p: 4, bgcolor: appTheme.palette.background.default, color: appTheme.palette.error.main }}>Error: {error}</Typography>;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: appTheme.palette.background.default }}>
      {/* Sidebar - Gunakan komponen Sidebar yang terpisah */}
      <Sidebar activePage="Laporan Masuk" />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 4, ml: '250px', bgcolor: appTheme.palette.background.default }}>
        <Typography variant="h4" sx={{ mb: 4, color: appTheme.palette.primary.main }}>
          Laporan Masuk
        </Typography>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <TextField
            label="Cari Laporan"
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
                width: { xs: '100%', sm: 'auto' },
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
          <Button
            variant="contained"
            color="primary"
            startIcon={<DownloadIcon />}
            onClick={() => exportCSV(filteredReports)}
          >
            Export CSV
          </Button>
        </Stack>

        {filteredReports.length === 0 ? (
          <Typography sx={{ mt: 4, color: appTheme.palette.text.primary }}>
            Tidak ada laporan baru yang masuk.
          </Typography>
        ) : (
          <Paper sx={{ mt: 3, borderRadius: 3, bgcolor: appTheme.palette.background.paper }}>
            <TableContainer>
              <Table stickyHeader aria-label="laporan masuk table">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>ID Laporan</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Judul</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Pelapor (UID)</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Tanggal Laporan</TableCell>
                    <TableCell sx={{ color: appTheme.palette.text.primary }}>Status</TableCell>
                    <TableCell align="center" sx={{ color: appTheme.palette.text.primary }}>Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedReports.map((report) => ( // MODIFIKASI: Gunakan paginatedReports
                    <TableRow
                      key={report.id}
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      <TableCell component="th" scope="row" sx={{ color: appTheme.palette.text.primary }}>
                        {report.id.substring(0, 7)}...
                      </TableCell>
                      <TableCell sx={{ color: appTheme.palette.text.primary }}>{report.judul}</TableCell>
                      <TableCell sx={{ color: appTheme.palette.text.primary }}>{report.userId ? report.userId.substring(0, 7) + '...' : 'N/A'}</TableCell>
                      <TableCell sx={{ color: appTheme.palette.text.primary }}>{report.created_at?.toDate().toLocaleString() || 'N/A'}</TableCell>
                      <TableCell>
                        <Box component="span" sx={{
                            fontWeight: 600,
                            color: appTheme.palette.warning.main
                        }}>
                              {report.status}
                        </Box>
                      </TableCell>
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
                          onClick={() => navigate(`/detail/${report.userId}/${report.id}`)}
                          startIcon={<VisibilityIcon />}
                        >
                          Lihat Detail
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {/* Pagination Component (MODIFIKASI BARU) */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]} // Opsi jumlah baris per halaman
              component="div"
              count={filteredReports.length} // Total baris yang difilter
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{
                color: appTheme.palette.text.primary,
                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                  color: appTheme.palette.text.secondary, // Warna teks pagination
                },
                '.MuiTablePagination-select, .MuiTablePagination-actions': {
                  color: appTheme.palette.text.primary,
                },
                '.MuiSvgIcon-root': { // Warna ikon panah
                  color: appTheme.palette.text.primary,
                },
              }}
            />
          </Paper>
        )}
      </Box>
    </Box>
  );
}

export default IncomingReportsPage;