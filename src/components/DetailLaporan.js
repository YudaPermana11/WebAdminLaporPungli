// src/components/DetailLaporan.jsx
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { doc, getDoc, updateDoc, collection, addDoc, Timestamp } from "firebase/firestore";
import { useParams, useNavigate } from "react-router-dom";

import jsPDF from "jspdf";
import "jspdf-autotable";

// IMPOR KOMPONEN MUI
import {
  Box,
  Typography,
  CircularProgress,
  Stack,
  Grid,
  Paper,
  Button,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  Card,
  CardMedia,
  CardContent,
} from "@mui/material";
// IMPOR IKON MUI
import {
  ArrowBack as ArrowBackIcon,
  DescriptionOutlined as DescriptionIcon,
  LocationOnOutlined as LocationIcon,
  CalendarTodayOutlined as CalendarIcon,
  ContactMailOutlined as ContactIcon,
  Save as SaveIcon,
  PictureAsPdf as PdfIcon,
  CheckCircleOutline as StatusSuccessIcon,
  HourglassEmptyOutlined as StatusPendingIcon,
  UpdateOutlined as StatusProcessingIcon,
  CancelOutlined as StatusRejectedIcon, // Menambahkan ikon untuk status 'Tidak Diproses'
} from "@mui/icons-material";

// IMPOR SIDEBAR DAN TEMA
import Sidebar from "./Sidebar";
import appTheme from '../theme/appTheme';

function DetailLaporan() {
  const { userId, laporanId } = useParams();
  const navigate = useNavigate();
  const [laporan, setLaporan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  useEffect(() => {
    async function fetchLaporan() {
      setLoading(true);
      try {
        const docRef = doc(db, "laporan", userId, "user_laporan", laporanId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setLaporan(docSnap.data());
          setNewStatus(docSnap.data().status);
        } else {
          setLaporan(null);
        }
      } catch (error) {
        console.error("Error fetching laporan:", error);
        setSnackbarMessage(`Gagal memuat laporan: ${error.message}`);
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
      } finally {
        setLoading(false);
      }
    }
    fetchLaporan();
  }, [userId, laporanId]);

  const handleUpdateStatus = async () => {
    try {
      const docRef = doc(db, "laporan", userId, "user_laporan", laporanId);
      await updateDoc(docRef, { status: newStatus });

      await addDoc(collection(db, "notifications"), {
        userId: userId,
        laporanId: laporanId,
        laporanJudul: laporan.judul || "",
        message: `Status laporan Anda (${laporan.judul}) telah diubah menjadi ${newStatus}`,
        isRead: false,
        timestamp: Timestamp.now(),
        status: newStatus, // Penting: pastikan notifikasi membawa status baru
      });

      setLaporan(prev => ({ ...prev, status: newStatus }));
      setSnackbarMessage("Status laporan berhasil diubah dan notifikasi terkirim!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      console.error("Error updating status:", error);
      setSnackbarMessage(`Gagal mengubah status: ${error.message}`);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  // eksport pdf
  const exportPDF = async () => {
    if (!laporan) return;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Laporan Pungutan Liar", 14, 22);

    doc.setFontSize(12);
    const lineHeight = 8;
    let y = 30;

    const maxWidth = 180;
    const addText = (label, value) => {
      if (value) {
        if (label === 'Deskripsi') {
          doc.text(`${label}:`, 14, y);
          y += lineHeight;
          const splitText = doc.splitTextToSize(value, maxWidth);
          doc.text(splitText, 14, y);
          y += (splitText.length * lineHeight);
        } else {
          const combinedText = `${label}: ${value}`;
          const splitTextForShort = doc.splitTextToSize(combinedText, maxWidth);
          doc.text(splitTextForShort, 14, y);
          y += (splitTextForShort.length * lineHeight);
        }
      }
    };

    addText(`Judul`, laporan.judul);
    addText(`Deskripsi`, laporan.deskripsi);
    addText(`Jenis`, laporan.jenis);
    addText(`Lokasi Kejadian`, laporan.lokasi_kejadian);

    if (laporan.tanggal_kejadian) {
      const tanggal = laporan.tanggal_kejadian.toDate
        ? laporan.tanggal_kejadian.toDate().toLocaleDateString('id-ID', {year: 'numeric', month: 'long', day: 'numeric'})
        : String(laporan.tanggal_kejadian);
      addText(`Tanggal Kejadian`, tanggal);
    }
    
    // addText(`Nama Pelapor`, laporan.nama_pelapor);
    // addText(`Nomor Kontak`, laporan.nomor_kontak);
    
    // Tambahkan gambar bukti ke PDF jika ada
    if (laporan.bukti_pendukung) {
      y += 10; // Spasi sebelum gambar
      doc.text("Bukti Pendukung:", 14, y);
      y += lineHeight;

      try {
        // === Logika untuk memuat gambar dan mendapatkan ukuran aslinya ===
        const img = new Image();
        img.src = laporan.bukti_pendukung;

        // Gunakan Promise untuk menunggu gambar selesai dimuat
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = () => {
            console.error("Gagal memuat gambar bukti pendukung.");
            setSnackbarMessage("Gagal memuat gambar bukti untuk PDF.");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            resolve(); // Tetap resolve agar proses PDF bisa lanjut
          };
        });

        if (img.width > 0 && img.height > 0) {
          const imgOriginalWidth = img.width;
          const imgOriginalHeight = img.height;

          const pageAvailableWidth = doc.internal.pageSize.width - 2 * 14; // Lebar halaman - 2 * margin
          const pageAvailableHeight = doc.internal.pageSize.height - y - 20; // Sisa tinggi halaman - margin bawah

          let finalImgWidth = imgOriginalWidth;
          let finalImgHeight = imgOriginalHeight;

          // Hitung faktor skala untuk memastikan gambar muat di halaman
          const widthRatio = pageAvailableWidth / imgOriginalWidth;
          const heightRatio = pageAvailableHeight / imgOriginalHeight;
          
          // Gunakan rasio yang lebih kecil agar gambar muat sepenuhnya
          const scaleFactor = Math.min(widthRatio, heightRatio);

          if (scaleFactor < 1) { // Hanya perkecil jika gambar terlalu besar
            finalImgWidth = imgOriginalWidth * scaleFactor;
            finalImgHeight = imgOriginalHeight * scaleFactor;
          }

          const imgX = (doc.internal.pageSize.width - finalImgWidth) / 2;

          // Tambah halaman baru jika gambar tidak muat
          if (y + finalImgHeight > doc.internal.pageSize.height - 20) {
            doc.addPage();
            y = 20; // Mulai dari atas halaman baru
          }

          doc.addImage(laporan.bukti_pendukung, 'JPEG', imgX, y, finalImgWidth, finalImgHeight);
          y += finalImgHeight + 10; // Sesuaikan posisi Y setelah gambar
        } else {
          // Fallback jika dimensi gambar tidak valid
          console.warn("Dimensi gambar bukti tidak valid.");
          setSnackbarMessage("Gambar bukti tidak memiliki dimensi valid.");
          setSnackbarSeverity("warning");
          setSnackbarOpen(true);
        }
        // ================================================================
      } catch (error) {
        console.error("Error saat memproses gambar untuk PDF:", error);
        setSnackbarMessage(`Error saat memproses gambar: ${error.message}`);
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
      }
    }


    

    doc.save(`Laporan_${laporan.judul || 'tanpa_judul'}.pdf`);
    setSnackbarMessage("PDF berhasil diekspor!");
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };


  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", bgcolor: appTheme.palette.background.default }}><CircularProgress sx={{ color: appTheme.palette.primary.main }} /></Box>;
  if (!laporan) return <Typography sx={{ p: 4, bgcolor: appTheme.palette.background.default, color: appTheme.palette.error.main }}>Laporan tidak ditemukan.</Typography>;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: appTheme.palette.background.default }}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 4, ml: '250px', bgcolor: appTheme.palette.background.default }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ color: appTheme.palette.text.secondary }}>
            Detail Laporan
          </Typography>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/dashboard")}
            sx={{
                color: appTheme.palette.primary.main,
                borderColor: appTheme.palette.primary.main,
                '&:hover': {
                    backgroundColor: 'rgba(253, 219, 58, 0.1)',
                    borderColor: appTheme.palette.primary.main,
                }
            }}
          >
            Kembali ke Dashboard
          </Button>
        </Stack>

        {/* Bagian Informasi Laporan */}
        <Paper sx={{ p: 4, borderRadius: 3, bgcolor: appTheme.palette.background.paper, color: appTheme.palette.text.primary, mb: 4 }}>
          <Grid container spacing={3}>
            {/* Kolom Kiri: Detail Teks Laporan */}
            <Grid item xs={12} md={laporan.bukti_pendukung ? 7 : 12}>
              <Typography variant="h5" sx={{ mb: 2, color: appTheme.palette.primary.main }}>
                {laporan.judul || "Judul Tidak Tersedia"}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1, color: appTheme.palette.text.primary }}>
                Status: {" "}
                <Box component="span" sx={{
                  fontWeight: 600,
                  color: laporan.status === 'Laporan telah dibuat' ? appTheme.palette.warning.main :
                         laporan.status === 'Diproses' ? appTheme.palette.info.main :
                         laporan.status === 'Selesai' ? appTheme.palette.success.main :
                         appTheme.palette.error.main // Warna untuk 'Tidak Diproses'
                }}>
                  {laporan.status}
                </Box>
              </Typography>
              <Typography variant="body2" sx={{ mb: 2, color: appTheme.palette.text.primary }}>
                Tanggal Dibuat: {laporan.created_at?.toDate().toLocaleString('id-ID') || 'N/A'}
              </Typography>

              <Stack spacing={2} sx={{ mb: 3 }}>
                <Typography variant="body1" sx={{ color: appTheme.palette.text.primary }}>
                  <DescriptionIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Deskripsi: {laporan.deskripsi || 'Tidak tersedia'}
                </Typography>
                <Typography variant="body1" sx={{ color: appTheme.palette.text.primary }}>
                  <LocationIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Lokasi Kejadian: {laporan.lokasi_kejadian || 'Tidak tersedia'}
                </Typography>
                <Typography variant="body1" sx={{ color: appTheme.palette.text.primary }}>
                  <CalendarIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Tanggal Kejadian: {laporan.tanggal_kejadian?.toDate().toLocaleString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) || 'Tidak tersedia'}
                </Typography>
                <Typography variant="body1" sx={{ color: appTheme.palette.text.primary }}>
                  <ContactIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Nama Pelapor: {laporan.nama_pelapor || 'Anonim'}
                </Typography>
                <Typography variant="body1" sx={{ color: appTheme.palette.text.primary }}>
                  <ContactIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Nomor Kontak: {laporan.nomor_kontak || 'Tidak tersedia'}
                </Typography>
                <Typography variant="body1" sx={{ color: appTheme.palette.text.primary }}>
                  <DescriptionIcon sx={{ mr: 1, verticalAlign: 'middle' }} /> Jenis Pungli: {laporan.jenis || 'Tidak tersedia'}
                </Typography>
              </Stack>
            </Grid>

            {/* Kolom Kanan: Bukti Pendukung (jika ada) */}
            {laporan.bukti_pendukung && (
              <Grid item xs={12} md={5}>
                <Typography variant="h6" sx={{ mb: 1, color: appTheme.palette.primary.main }}>
                  Bukti Pendukung
                </Typography>
                <Card sx={{ maxWidth: '100%', borderRadius: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.3)', bgcolor: appTheme.palette.background.default }}>
                  <CardMedia
                    component="img"
                    image={laporan.bukti_pendukung}
                    alt="Bukti Pendukung"
                    sx={{ maxHeight: 300, objectFit: 'contain', width: '100%' }}
                  />
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Gambar bukti yang dilampirkan oleh pelapor.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </Paper>

        {/* Bagian Aksi Admin: Ubah Status & Export PDF */}
        <Paper sx={{ p: 4, borderRadius: 3, bgcolor: appTheme.palette.background.paper, color: appTheme.palette.text.primary, mb: 4 }}>
          <Stack spacing={3}>
            <Typography variant="h6" sx={{ color: appTheme.palette.primary.main }}>
              Aksi Laporan
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={4}>
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  fullWidth
                  sx={{
                    color: appTheme.palette.text.primary,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(217, 217, 217, 0.3)' },
                    '& .MuiSvgIcon-root': { color: appTheme.palette.text.primary },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: appTheme.palette.action.active },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: appTheme.palette.action.active },
                  }}
                >
                  <MenuItem value="Laporan telah dibuat" sx={{ color: appTheme.palette.info.main }}>
                    <StatusPendingIcon sx={{ mr: 1, color: appTheme.palette.info.main }} /> Laporan telah dibuat
                  </MenuItem>
                  <MenuItem value="Diproses" sx={{ color: appTheme.palette.warning.main }}> 
                    <StatusProcessingIcon sx={{ mr: 1, color: appTheme.palette.warning.main }} /> Diproses
                  </MenuItem>
                  <MenuItem value="Selesai" sx={{ color: appTheme.palette.success.main }}>
                    <StatusSuccessIcon sx={{ mr: 1, color: appTheme.palette.success.main }} /> Selesai
                  </MenuItem>
                  {/* MENAMBAHKAN OPSI "TIDAK DIPROSES" */}
                  <MenuItem value="Tidak Diproses" sx={{ color: appTheme.palette.error.main }}>
                    <StatusRejectedIcon sx={{ mr: 1, color: appTheme.palette.error.main }} /> Tidak Diproses
                  </MenuItem>
                </Select>
              </Grid>
              <Grid item xs={12} sm={6} md={8}>
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    onClick={handleUpdateStatus}
                    disabled={newStatus === laporan.status}
                  >
                    Simpan Perubahan Status
                  </Button>
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<PdfIcon />}
                    onClick={exportPDF}
                  >
                    Export PDF
                  </Button>
                </Stack>
              </Grid>
            </Grid>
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

export default DetailLaporan;