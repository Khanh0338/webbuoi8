// pages/api/classes.js
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  // Lấy session để kiểm tra xác thực
  const session = await getSession({ req });

  // Nếu chưa đăng nhập
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Kiểm tra quyền: chỉ ROLE_ADVISOR mới được phép
  if (session.user?.role !== "ROLE_ADVISOR") {
    return res.status(403).json({
      error: "Forbidden",
      message: "Bạn không có quyền truy cập tài nguyên này",
      requiredRole: "ROLE_ADVISOR",
      userRole: session.user?.role,
    });
  }

  // Dữ liệu giả lập
  const classes = [
    { id: 1, name: "Lớp A1", students: 30 },
    { id: 2, name: "Lớp A2", students: 28 },
    { id: 3, name: "Lớp A3", students: 32 },
  ];

  return res.status(200).json({
    success: true,
    classes: classes,
    count: classes.length,
  });
}