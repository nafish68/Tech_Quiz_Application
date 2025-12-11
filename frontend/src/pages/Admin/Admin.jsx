import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import AdminDashboard from "../../components/AdminDashboard/AdminDashboard";

const Admin = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <AdminDashboard />
    </div>
  );
};

export default Admin;
