import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    if (email === "test@test.com" && password === "123456") {
      navigate("/upload");
    } else {
      setError("Invalid credentials");
    }
  };

  return (
    // <div
    //   style={{
    //     maxWidth: 420,
    //     margin: "40px auto",
    //     padding: 20,
    //     marginTop: "10px",
    //   }}
    // >
    //   <h2>Login</h2>
    //   <input
    //     placeholder="Email"
    //     value={email}
    //     onChange={(e) => setEmail(e.target.value)}
    //     style={{ width: "100%", padding: 8, marginBottom: 10 }}
    //   />
    //   <input
    //     type="password"
    //     placeholder="Password"
    //     value={password}
    //     onChange={(e) => setPassword(e.target.value)}
    //     style={{
    //       width: "100%",
    //       padding: 8,
    //       marginBottom: 8,
    //       marginTop: "10px",
    //     }}
    //   />
    //   <button
    //     onClick={handleLogin}
    //     style={{ width: "100%", padding: 8, marginTop: "10px" }}
    //   >
    //     Login
    //   </button>
    //   {error && <p style={{ color: "red" }}>{error}</p>}
    // </div>

    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f0f2f5",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: 380,
          padding: "40px 30px",
          backgroundColor: "#ffffff",
          borderRadius: 12,
          boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: 30 }}>Login</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "92%",
            padding: 12,
            marginBottom: 20,
            borderRadius: 6,
            border: "1px solid #ccc",
            fontSize: 16,
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "92%",
            padding: 12,
            marginBottom: 20,
            borderRadius: 6,
            border: "1px solid #ccc",
            fontSize: 16,
          }}
        />

        <button
          onClick={handleLogin}
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 6,
            border: "none",
            backgroundColor: "#007BFF",
            color: "#fff",
            fontSize: 16,
            cursor: "pointer",
            transition: "background-color 0.3s",
          }}
          onMouseEnter={(e) => {
            const target = e.target as HTMLButtonElement;
            target.style.backgroundColor = "#0056b3";
          }}
          onMouseLeave={(e) => {
            const target = e.target as HTMLButtonElement;
            target.style.backgroundColor = "#007BFF";
          }}
        >
          Login
        </button>

        {error && <p style={{ color: "red", marginTop: 15 }}>{error}</p>}

        <p
          style={{
            marginTop: 20,
            textAlign: "center",
            fontSize: 14,
            color: "#555",
          }}
        >
          Don't have an account?{" "}
          <span style={{ color: "#007BFF", cursor: "pointer" }}>Sign Up</span>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
