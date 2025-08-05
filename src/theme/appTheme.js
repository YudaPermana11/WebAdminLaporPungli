import { createTheme } from "@mui/material/styles";

// --- Warna dari aplikasi mobile Flutter Anda ---
const AppColors = {
  navBar: "#4B4F55",
  backgroundDark: "#41444B",
  backgroundWhite: "#F8F8F8",
  backgroundLight: "#52575D",
  textGrey: "#D9D9D9",
  textWhite: "#FFFFFF",
  textYeLight: "#FAEF5D",
  buttonYellow: "#FDDB3A",
  buttonRed: "#FF004D",
};

// --- Definisi Tema Material-UI ---
const appTheme = createTheme({
  palette: {
    // --- Warna Primer ---
    primary: {
      main: AppColors.buttonYellow, // Menggunakan kuning dari Flutter sebagai primer
      contrastText: '#000000', // Teks hitam untuk tombol kuning
    },
    // --- Warna Sekunder ---
    secondary: {
      main: AppColors.textYeLight, // Menggunakan kuning muda dari Flutter sebagai sekunder
    },
    // --- Warna Latar Belakang dari Flutter ---
    background: {
      default: AppColors.backgroundDark, // backgroundDark untuk latar belakang halaman
      paper: AppColors.navBar, // navBar untuk Card, Paper, dll (elemen "kertas")
      light: AppColors.backgroundLight, // backgroundLight
      white: AppColors.backgroundWhite, // backgroundWhite
    },
    // --- Warna Teks dari Flutter ---
    text: {
      primary: AppColors.textGrey, // textGrey untuk teks umum
      secondary: AppColors.textYeLight, // textYeLight untuk aksen/judul
      white: AppColors.textWhite, // textWhite
      dark: AppColors.navBar, // Untuk teks yang harus kontras di atas elemen terang
    },
    // --- Warna Aksen (Buttons) dari Flutter ---
    action: {
      active: AppColors.buttonYellow, // buttonYellow sebagai warna aktif/aksi
      hover: "rgba(253, 219, 58, 0.08)", // Hover effect untuk buttonYellow
    },
    error: { // Untuk tombol merah (Logout, dll)
      main: AppColors.buttonRed, // buttonRed dari Flutter
    },
    success: { // Untuk indikator positif (misal +%)
      main: "#27ae60", // Hijau standar yang bagus
    },
    warning: { // Untuk indikator perhatian (misal pending)
        main: "#f1c40f", // Kuning standar yang bagus
    },
    info: { // Untuk indikator informasi (misal proses)
        main: "#3498db", // Biru standar yang bagus
    },
  },
  typography: {
    fontFamily: "Poppins, sans-serif", // Pastikan font Poppins diimpor di index.html
    h4: {
      fontWeight: 600,
      color: AppColors.textYeLight, // Judul besar menggunakan kuning muda
    },
    h5: {
      fontWeight: 500,
      color: AppColors.textYeLight, // Judul sedang menggunakan kuning muda
    },
    h6: {
      fontWeight: 500,
      color: AppColors.textGrey, // Judul kecil menggunakan abu-abu
    },
    body1: {
      color: AppColors.textGrey,
    },
    body2: {
      color: AppColors.textGrey,
    },
    caption: {
      color: AppColors.textGrey,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          backgroundColor: AppColors.navBar, // Warna kartu/paper dari navBar
          color: AppColors.textGrey,
          "&:hover": {
            transform: "translateY(-5px)",
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.3)",
          },
        },
      },
    },
    MuiPaper: {
        styleOverrides: {
            root: {
                borderRadius: 12,
                boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                backgroundColor: AppColors.navBar, // Background Paper (sidebar)
                color: AppColors.textGrey,
            }
        }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
        },
        containedPrimary: {
            backgroundColor: AppColors.buttonYellow,
            color: '#000000', // Teks hitam untuk kontras di atas kuning
            "&:hover": {
                backgroundColor: "rgb(255, 228, 58)",
            },
        },
        containedSecondary: {
            backgroundColor: AppColors.buttonRed,
            color: AppColors.textWhite,
            "&:hover": {
                backgroundColor: "rgb(255, 30, 90)",
            },
        },
        textPrimary: {
            color: AppColors.buttonYellow,
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          color: AppColors.textGrey,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(217, 217, 217, 0.3)",
          },
          "& .MuiSvgIcon-root": {
            color: AppColors.textGrey,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: AppColors.buttonYellow,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: AppColors.buttonYellow,
          },
        },
        select: {
          padding: '10px 14px',
        },
      },
    },
    MuiMenuItem: {
        styleOverrides: {
            root: {
                backgroundColor: AppColors.navBar, // Background menu item
                color: AppColors.textGrey,
                "&:hover": {
                    backgroundColor: "rgba(253, 219, 58, 0.1)",
                },
                "&.Mui-selected": {
                    backgroundColor: "rgba(253, 219, 58, 0.2)",
                    color: AppColors.textYeLight,
                }
            }
        }
    },
    MuiTableContainer: {
        styleOverrides: {
            root: {
                backgroundColor: AppColors.navBar, // Warna background TableContainer
                borderRadius: 12,
                boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
            }
        }
    },
    MuiTableHead: {
        styleOverrides: {
            root: {
                backgroundColor: AppColors.backgroundLight, // backgroundLight untuk header tabel
                "& .MuiTableCell-root": {
                    color: AppColors.textYeLight,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    borderBottom: '1px solid rgba(217, 217, 217, 0.1)'
                }
            }
        }
    },
    MuiTableCell: {
        styleOverrides: {
            root: {
                color: AppColors.textGrey,
                borderBottom: '1px solid rgba(217, 217, 217, 0.1)',
            }
        }
    },
    MuiTableRow: {
        styleOverrides: {
            root: {
                "&:hover": {
                    backgroundColor: "rgba(253, 219, 58, 0.05)",
                }
            }
        }
    },
    MuiSnackbarContent: { // Untuk Snackbar (pesan notifikasi)
        styleOverrides: {
            root: {
                backgroundColor: AppColors.navBar,
                color: AppColors.textWhite,
            }
        }
    },
    MuiAlert: { // Jika Anda menggunakan komponen Alert (misal untuk error)
        styleOverrides: {
            root: {
                backgroundColor: AppColors.navBar,
                color: AppColors.textWhite,
            }
        }
    }
  },
});

export default appTheme; // Export tema ini agar bisa diimpor