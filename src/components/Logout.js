import React, { useEffect } from "react";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    signOut(auth)
      .then(() => {
        navigate("/login");
      })
      .catch((error) => {
        console.error("Error saat logout:", error);
        alert("Gagal logout, coba lagi.");
      });
  }, [navigate]);

  return <p>Logging out...</p>;
}

export default Logout;
