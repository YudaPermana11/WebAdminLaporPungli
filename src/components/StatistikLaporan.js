// src/components/StatistikLaporan.js
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { collectionGroup, query, where, getDocs } from "firebase/firestore";
import { Bar } from "react-chartjs-2";
import { Box, Typography, CircularProgress, Button } from "@mui/material";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function StatistikLaporan() {
  const navigate = useNavigate();
  const [laporanPerHari, setLaporanPerHari] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cari tanggal Senin minggu ini
  function getStartOfWeek(date) {
    const day = date.getDay(); // 0 = Minggu, 1 = Senin, ...
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Senin sebagai awal minggu
    return new Date(date.setDate(diff));
  }

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const now = new Date();
        const startDate = getStartOfWeek(new Date(now));
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);

        // Query Firestore untuk laporan dalam rentang minggu ini
        const q = query(
          collectionGroup(db, "user_laporan"),
          where("created_at", ">=", startDate),
          where("created_at", "<=", endDate)
        );
        const snapshot = await getDocs(q);

        // Siapkan objek hitung laporan per hari (0 untuk semua hari)
        const counts = {};
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          const key = d.toISOString().slice(0, 10);
          counts[key] = 0;
        }

        snapshot.forEach((doc) => {
          const data = doc.data();
          if (data.created_at) {
            const createdDate = data.created_at.toDate().toISOString().slice(0, 10);
            if (counts.hasOwnProperty(createdDate)) {
              counts[createdDate]++;
            }
          }
        });

        setLaporanPerHari(counts);
        setLoading(false);
      } catch (e) {
        setError(e.message);
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading)
    return (
      <Box textAlign="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  if (error) return <Typography color="error">Error: {error}</Typography>;

  // Siapkan data chart
  const labels = Object.keys(laporanPerHari);
  const dataValues = labels.map((date) => parseInt(laporanPerHari[date], 10) || 0);

  const data = {
    labels,
    datasets: [
      {
        label: "Jumlah Laporan",
        data: dataValues,
        backgroundColor: "rgba(53, 162, 235, 0.7)",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // supaya bisa dikontrol tinggi/lebar manual
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
    plugins: {
      legend: { position: "top" },
      title: {
        display: true,
        text: "Statistik Laporan Mingguan",
      },
    },
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Statistik Laporan Mingguan
        </Typography>
        <Button variant="contained" color="primary" onClick={() => navigate("/dashboard")}>
          Kembali ke Dashboard
        </Button>
      </Box>

      {/* Container dengan ukuran tetap */}
      <Box sx={{ maxWidth: 1280, height: 720, margin: "auto" }}>
        <Bar options={options} data={data} />
      </Box>
    </Box>
  );
}

export default StatistikLaporan;
