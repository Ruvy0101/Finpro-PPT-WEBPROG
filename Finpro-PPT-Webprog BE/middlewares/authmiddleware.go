package middlewares

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func RequireAuth(c *gin.Context) {
	// 1. Ambil token dari header "Authorization"
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Akses ditolak. Token tidak ditemukan!"})
		c.Abort()
		return
	}

	// Format token biasanya "Bearer <token_string>", kita pisahkan untuk mengambil tokennya saja
	tokenString := strings.Replace(authHeader, "Bearer ", "", 1)

	// 2. Validasi Token
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("metode enkripsi tidak valid")
		}
		// Gunakan Secret Key yang sama dengan saat login
		return []byte("tiki_bali_super_secret_key"), nil
	})

	if err != nil || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Token tidak valid atau sudah kadaluarsa"})
		c.Abort()
		return
	}

	// 3. Jika token aman, ekstrak datanya dan simpan di Gin Context agar bisa dibaca oleh Controller
	if claims, ok := token.Claims.(jwt.MapClaims); ok {
		c.Set("user_id", claims["user_id"])
		c.Set("role", claims["role"])
	}

	c.Next() // Lanjut ke proses controller
}
