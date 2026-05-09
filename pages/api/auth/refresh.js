// pages/api/auth/refresh.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ error: "Refresh token is required" });
  }

  try {
    // Giả lập kiểm tra refreshToken từ backend
    // Trong thực tế, bạn cần gọi API backend của bạn
    
    // Mô phỏng: xác thực refresh token
    if (!refreshToken.startsWith("refresh_token_")) {
      throw new Error("Invalid refresh token");
    }

    // Tạo token mới
    const newAccessToken = `access_token_${Date.now()}`;
    const newRefreshToken = `refresh_token_${Date.now()}`;
    const expiresIn = 3600; // 1 giờ

    return res.status(200).json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      expiresIn: expiresIn,
      tokenType: "Bearer",
    });
  } catch (error) {
    console.error("Refresh token error:", error);
    return res.status(401).json({ error: "Invalid refresh token" });
  }
}
