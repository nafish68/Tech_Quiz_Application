import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";

const Home = () => {
  let isAdmin = false;

  try {
    const storedUser =
      localStorage.getItem("currentUser") ||
      localStorage.getItem("user") ||
      localStorage.getItem("loggedInUser");

    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user && (user.isAdmin === true || user.role === "admin")) {
        isAdmin = true;
      }
    }
  } catch (err) {
    console.error("Error reading user from localStorage:", err);
  }

  return (
    <div>
      <Navbar />
      {isAdmin ? (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10 border border-slate-100 max-w-xl text-center">
            <h2 className="text-2xl font-semibold mb-2 text-slate-900">
              Admin Dashboard
            </h2>
            <p className="text-slate-600 text-sm md:text-base">
              You are logged in as <strong>Admin</strong>. Admins cannot attempt
              quizzes from this page. Use the admin portal to add / delete
              questions and view user results.
            </p>
          </div>
        </div>
      ) : (
        <Sidebar />
      )}
    </div>
  );
};

export default Home;
