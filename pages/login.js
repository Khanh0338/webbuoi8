// pages/login.js
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useState } from "react";

export default function Login() {
  const router = useRouter();
  const { data: session } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Nếu đã đăng nhập, redirect về dashboard
  if (session) {
    router.push("/");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Thông tin đăng nhập không chính xác");
      } else if (result?.ok) {
        router.push("/");
      }
    } catch (err) {
      setError("Đã xảy ra lỗi trong quá trình đăng nhập");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginBox}>
        <div style={styles.iconBox}>🔒</div>
        <h1 style={styles.title}>Đăng Nhập</h1>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="student"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            disabled={loading}
          />
          <input
            type="password"
            placeholder="••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            disabled={loading}
          />
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Đang xử lý..." : "Đăng Nhập"}
          </button>
        </form>

        {error && (
          <div style={styles.errorBox}>
            <strong>❌ Bị Từ Chối Truy Cập</strong>
            <p>{error}</p>
            <p style={styles.roleInfo}>Role của bạn: {username || "N/A"}</p>
          </div>
        )}

        <div style={styles.demoBox}>
          <strong>Demo Credentials:</strong>
          <p>Student: student / 123456 (ROLE_STUDENT)</p>
          <p>Advisor: advisor / 123456 (ROLE_ADVISOR)</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  loginBox: {
    background: "white",
    borderRadius: "8px",
    padding: "40px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
  },
  iconBox: {
    fontSize: "48px",
    textAlign: "center",
    marginBottom: "20px",
  },
  title: {
    textAlign: "center",
    color: "#333",
    marginBottom: "30px",
    fontSize: "24px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginBottom: "20px",
  },
  input: {
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
    fontFamily: "inherit",
  },
  button: {
    padding: "12px",
    background: "#667eea",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "background 0.3s",
  },
  errorBox: {
    background: "#ffe6e6",
    border: "1px solid #ffcccc",
    borderRadius: "4px",
    padding: "15px",
    marginBottom: "20px",
    color: "#c33",
    fontSize: "14px",
  },
  roleInfo: {
    margin: "8px 0 0 0",
    fontSize: "12px",
  },
  demoBox: {
    background: "#f5f5f5",
    padding: "15px",
    borderRadius: "4px",
    fontSize: "12px",
    color: "#666",
  },
};