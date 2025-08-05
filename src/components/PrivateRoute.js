// src/components/PrivateRoute.js
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

function PrivateRoute({ children }) {
  const [user, loading] = useAuthState(auth);
  const [isAdmin, setIsAdmin] = useState(null); // null = belum cek, true/false = hasil cek
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAdminRole() {
      if (!user) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }
      try {
        const adminDocRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminDocRef);
        if (adminSnap.exists()) {
          const data = adminSnap.data();
          setIsAdmin(data.role === "admin");
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        setIsAdmin(false);
      }
      setChecking(false);
    }

    checkAdminRole();
  }, [user]);

  if (loading || checking) {
    // Loading saat cek auth dan role admin
    return <div>Loading...</div>;
  }

  if (!user || !isAdmin) {
    // Jika belum login atau bukan admin, redirect ke login
    return <Navigate to="/login" replace />;
  }

  // Jika sudah login dan admin, render children (komponen yang dimaksud)
  return children;
}

export default PrivateRoute;
