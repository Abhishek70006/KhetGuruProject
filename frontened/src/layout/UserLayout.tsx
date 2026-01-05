import React from "react";
import { Outlet, Link } from "react-router-dom";

const UserLayout = () => {
  return (
    <div className="app-layout">
      {/* User Sidebar/Menu */}
  

      {/* Page Content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default UserLayout;
