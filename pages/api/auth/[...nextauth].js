import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Mô phỏng kiểm tra credentials từ backend
        const users = [
          {
            id: 1,
            username: "student",
            password: "123456",
            role: "ROLE_STUDENT",
          },
          {
            id: 2,
            username: "advisor",
            password: "123456",
            role: "ROLE_ADVISOR",
          },
        ];

        const user = users.find(
          (u) =>
            u.username === credentials?.username &&
            u.password === credentials?.password
        );

        if (!user) {
          throw new Error("Invalid credentials");
        }

        // Giả lập việc gọi API backend để lấy token
        const tokens = {
          accessToken: `access_token_${user.id}_${Date.now()}`,
          refreshToken: `refresh_token_${user.id}_${Date.now()}`,
          expiresIn: 60, // 1 phút (để dễ test)
        };

        return {
          id: user.id,
          name: user.username,
          email: `${user.username}@example.com`,
          role: user.role,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          accessTokenExpires: Date.now() + tokens.expiresIn * 1000,
        };
      },
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/login",
  },

  callbacks: {
    // Callback jwt: lưu token vào JWT
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpires = user.accessTokenExpires;
      }

      // Kiểm tra token hết hạn, nếu hết hạn thì refresh
      const shouldRefresh =
        token.accessTokenExpires && Date.now() >= token.accessTokenExpires - 60000; // refresh 1 phút trước khi hết hạn

      if (shouldRefresh) {
        try {
          // Gọi API backend để refresh token
          const response = await fetch(
            process.env.NEXTAUTH_URL + "/api/auth/refresh",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ refreshToken: token.refreshToken }),
            }
          );

          if (response.ok) {
            const refreshedTokens = await response.json();
            token.accessToken = refreshedTokens.accessToken;
            token.refreshToken = refreshedTokens.refreshToken || token.refreshToken;
            token.accessTokenExpires = refreshedTokens.expiresIn
              ? Date.now() + refreshedTokens.expiresIn * 1000
              : Date.now() + 3600 * 1000; // mặc định 1 giờ
          } else {
            token.error = "RefreshTokenExpired";
          }
        } catch (error) {
          console.error("Token refresh failed:", error);
          token.error = "RefreshTokenExpired";
        }
      }

      return token;
    },

    // Callback session: đưa thông tin từ JWT vào session
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.id,
        role: token.role,
      };
      session.accessToken = token.accessToken;
      session.error = token.error;

      return session;
    },
  },

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 giờ
    updateAge: 60 * 60, // cập nhật session mỗi 1 giờ
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 24 * 60 * 60, // 24 giờ
  },

  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
