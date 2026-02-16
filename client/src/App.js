import React, { useState } from "react";
import Admin from "./Admin";
import User from "./User";

function App() {
  const [role, setRole] = useState(null);

  if (!role) {
    return (
      <div style={{ padding: 40 }}>
        <h2>Select Role</h2>
        <button onClick={() => setRole("admin")}>Admin</button>
        <button onClick={() => setRole("user")}>User</button>
      </div>
    );
  }

  return role === "admin" ? <Admin /> : <User />;
}

export default App;
