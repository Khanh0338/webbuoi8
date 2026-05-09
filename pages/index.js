// pages/index.js
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [classes, setClasses] = useState([]);
  const [tokenInfo, setTokenInfo] = useState(null);

  // Redirect nếu chưa đăng nhập
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Fetch danh sách lớp (chỉ ROLE_ADVISOR mới thấy)
  useEffect(() => {
    if (session?.accessToken) {
      fetchClasses();
      // Cập nhật token info
      setTokenInfo({
        user: session.user?.name,
        role: session.user?.role,
        tokenExpires: new Date(
          session.user?.accessTokenExpires || Date.now()
        ).toLocaleTimeString(),
      });
    }
  }, [session?.accessToken]);

  const fetchClasses = async () => {
    try {
      // Giả lập API call với authorization
      const response = await fetch("/api/classes", {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (response.status === 403) {
        // Nếu không có quyền
        setClasses([]);
      } else if (response.ok) {
        const data = await response.json();
        setClasses(data.classes || []);
      }
    } catch (error) {
      console.error("Fetch classes error:", error);
    }
  };

  if (status === "loading") {
    return <div style={styles.container}>Đang tải...</div>;
  }

  if (status === "unauthenticated") {
    return null;
  }

  const isAdvisor = session?.user?.role === "ROLE_ADVISOR";

  return (
    <div style={styles.container}>
      <div style={styles.dashboard}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>📊 Dashboard Cố Vấn</h1>
          <button
            onClick={() => signOut({ redirect: "/login" })}
            style={styles.logoutBtn}
          >
            Đăng Xuất
          </button>
        </div>

        {/* User Info */}
        <div style={styles.userInfo}>
          <div>
            <p>
              <strong>👤 Người dùng:</strong> {session?.user?.name}
            </p>
            <p>
              <strong>🔑 Role:</strong> <span style={styles.roleTag}>{session?.user?.role}</span>
            </p>
            <p>
              <strong>⏱️ Access Token hết hạn sau:</strong> {tokenInfo?.tokenExpires}
            </p>
            <p>
              <strong>🎫 Token hiện tại:</strong> {session?.accessToken?.substring(0, 20)}...
            </p>
          </div>
        </div>

        {/* Permission Check */}
        {!isAdvisor && (
          <div style={styles.accessDenied}>
            <strong>❌ Bị Từ Chối Truy Cập</strong>
            <p>Bạn không có quyền truy cập trang này. Chỉ Cố Vấn (ROLE_ADVISOR) mới được phép.</p>
            <p>
              Role của bạn: <span style={styles.roleTag}>{session?.user?.role}</span>
            </p>
            <button
              onClick={() => signOut({ redirect: "/login" })}
              style={styles.redirectBtn}
            >
              Đăng Xuất
            </button>
          </div>
        )}

        {/* Classes List (chỉ hiện nếu là ADVISOR) */}
        {isAdvisor && (
          <div style={styles.section}>
            <h2>📚 Danh Sách Lớp</h2>
            {classes.length > 0 ? (
              <div style={styles.classList}>
                {classes.map((cls) => (
                  <div key={cls.id} style={styles.classItem}>
                    <strong>{cls.name}</strong> - {cls.students} sinh viên
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.noData}>Không có dữ liệu lớp học</p>
            )}
          </div>
        )}

        {/* Token Refresh Instructions */}
        <div style={styles.instructions}>
          <h3>📋 Hướng dẫn demo:</h3>
          <ol style={styles.list}>
            <li>✅ Bấm "Lấy danh sách lớp" (Token còn hạn)</li>
            <li>⏳ Đợi 60+ giây hoặc cho ⏱️ hết hạn</li>
            <li>🔄 Bấm "Lấy danh sách lớp" lại (NextAuth tự động refresh token)</li>
            <li>🔍 Kiểm tra console để xem log "Token hết hạn, đang refresh..."</li>
          </ol>
        </div>

        <div style={styles.actions}>
          <button onClick={fetchClasses} style={styles.primaryBtn}>
            Lấy danh sách lớp
          </button>
          <button
            onClick={() => {
              console.log("Current Session:", session);
            }}
            style={styles.secondaryBtn}
          >
            Xem Session (F12)
          </button>
        </div>

        {/* Token Status */}
        <div style={styles.tokenStatus}>
          <h3>📌 Kết Quả:</h3>
          <pre style={styles.code}>
            {JSON.stringify(
              {
                classes: classes,
                session: {
                  accessToken: session?.accessToken,
                  expiresAt: tokenInfo?.tokenExpires,
                  error: session?.error || "none",
                },
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    minHeight: "100vh",
    padding: "20px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  dashboard: {
    maxWidth: "1000px",
    margin: "0 auto",
    background: "white",
    borderRadius: "8px",
    padding: "30px",
    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    borderBottom: "2px solid #667eea",
    paddingBottom: "15px",
  },
  title: {
    color: "#333",
    margin: 0,
  },
  logoutBtn: {
    padding: "8px 16px",
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  userInfo: {
    background: "#f8f9fa",
    padding: "15px",
    borderLeft: "4px solid #667eea",
    borderRadius: "4px",
    marginBottom: "20px",
  },
  roleTag: {
    background: "#667eea",
    color: "white",
    padding: "2px 8px",
    borderRadius: "3px",
    fontSize: "12px",
  },
  accessDenied: {
    background: "#ffe6e6",
    border: "2px solid #cc3333",
    borderRadius: "8px",
    padding: "20px",
    textAlign: "center",
    color: "#c33",
    marginBottom: "20px",
  },
  redirectBtn: {
    marginTop: "15px",
    padding: "10px 20px",
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
  },
  section: {
    marginBottom: "20px",
  },
  classList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "15px",
  },
  classItem: {
    background: "#f0f4ff",
    padding: "15px",
    borderRadius: "4px",
    border: "1px solid #667eea",
  },
  noData: {
    color: "#999",
    fontStyle: "italic",
  },
  instructions: {
    background: "#e8f4f8",
    padding: "15px",
    borderRadius: "4px",
    marginBottom: "20px",
    borderLeft: "4px solid #17a2b8",
  },
  list: {
    margin: "10px 0",
    paddingLeft: "20px",
  },
  actions: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  },
  primaryBtn: {
    padding: "10px 20px",
    background: "#667eea",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    flex: 1,
  },
  secondaryBtn: {
    padding: "10px 20px",
    background: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    flex: 1,
  },
  tokenStatus: {
    background: "#f5f5f5",
    padding: "15px",
    borderRadius: "4px",
  },
  code: {
    background: "#fff",
    border: "1px solid #ddd",
    padding: "10px",
    borderRadius: "4px",
    fontSize: "12px",
    overflow: "auto",
  },
};