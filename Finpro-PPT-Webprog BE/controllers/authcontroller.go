package controllers

import (
	"Finpro-PPT-Webprog/config"
	"Finpro-PPT-Webprog/models"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// Rahasia untuk membuat token (Idealnya disimpan di file .env, tapi kita pakai variabel dulu untuk sekarang)
var jwtSecret = []byte("tiki_bali_super_secret_key")

// Fungsi Register (sudah kamu buat sebelumnya)
func Register(c *gin.Context) {
	var input models.RegisterInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memproses password"})
		return
	}

	sqlStatement := `
		INSERT INTO users (name, email, password_hash, role, phone_number)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id
	`

	var newUserID int
	err = config.DB.QueryRow(
		sqlStatement, input.Name, input.Email, string(hashedPassword), input.Role, input.PhoneNumber,
	).Scan(&newUserID)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mendaftarkan user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Registrasi berhasil!", "user_id": newUserID})
}

// === FUNGSI LOGIN BARU ===
func Login(c *gin.Context) {
	var input models.LoginInput

	// 1. Tangkap input email dan password dari frontend
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 2. Cari user di database berdasarkan email
	var user struct {
		ID           int
		PasswordHash string
		Role         string
	}

	err := config.DB.QueryRow("SELECT id, password_hash, role FROM users WHERE email = $1", input.Email).
		Scan(&user.ID, &user.PasswordHash, &user.Role)

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email tidak ditemukan"})
		return
	}

	// 3. Cocokkan password yang diinput dengan password hash di database
	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(input.Password))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Password salah"})
		return
	}

	// 4. Jika sukses, buat Token JWT yang berlaku selama 24 jam
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": user.ID,
		"role":    user.Role,
		"exp":     time.Now().Add(time.Hour * 24).Unix(), // Token mati dalam 24 jam
	})

	tokenString, err := token.SignedString(jwtSecret)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat token"})
		return
	}

	// 5. Kirim token ke frontend
	c.JSON(http.StatusOK, gin.H{
		"message": "Login berhasil!",
		"token":   tokenString,
		"role":    user.Role,
	})
}

func LoginCourier(c *gin.Context) {
	var input models.LoginInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var courier struct {
		ID           int
		PasswordHash string
		Role         string
	}

	// Cuma narik yang role-nya courier
	err := config.DB.QueryRow("SELECT id, password_hash, role FROM users WHERE email = $1 AND role = 'courier'", input.Email).
		Scan(&courier.ID, &courier.PasswordHash, &courier.Role)

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Email kurir tidak ditemukan dawg!"})
		return
	}

	// CEK STRING BIASA KARENA PASSWORD GOFAR "12345" MENTAHAN
	if courier.PasswordHash != input.Password {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Password salah bos!"})
		return
	}

	// Bikin Token JWT pake secret key lu (tiki_bali_super_secret_key)
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": courier.ID,
		"role":    courier.Role,
		"exp":     time.Now().Add(time.Hour * 24).Unix(),
	})

	tokenString, err := token.SignedString(jwtSecret)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Login kurir berhasil!",
		"token":   tokenString,
		"role":    courier.Role,
	})
}

// === API BUAT NARIK DAFTAR PAKET KHUSUS KURIR YANG LOGIN ===
func GetCourierPackages(c *gin.Context) {
	// 1. Ambil token dari HP kurir
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Token mana token? Login dulu bos!"})
		return
	}
	tokenString := authHeader[len("Bearer "):]
	// 2. Cek keaslian token
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		return jwtSecret, nil
	})
	if err != nil || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Token expired atau ga valid"})
		return
	}
	// 3. Bongkar isi token buat dapet ID si Bobi
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Gagal baca token"})
		return
	}
	courierID := int(claims["user_id"].(float64))
	// 🚨 KITA PRINT KE TERMINAL GOLANG BIAR KETAHUAN HP SIAPA YANG LAGI BUKA!
	fmt.Printf("\n[HP-TRACKING] 📱 Kurir dengan Token ID: %d sedang membuka Aplikasi!\n", courierID)
	// 4. Query pakai COALESCE biar anti-crash kalau ada data NULL / Kosong di PostgreSQL
	query := `
        SELECT 
            id, 
            COALESCE(tracking_number, ''), 
            COALESCE(recipient_name, ''), 
            COALESCE(recipient_address, ''), 
            COALESCE(status, ''), 
            COALESCE(weight, 0.0), 
            COALESCE(courier_id, 0)
        FROM packages 
        WHERE courier_id = $1 
        ORDER BY id DESC
    `
	rows, err := config.DB.Query(query, courierID)
	if err != nil {
		fmt.Printf("[DB-ERROR] Gagal Query: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal narik data paket dari DB"})
		return
	}
	defer rows.Close()
	var packages []map[string]interface{}
	var count int
	for rows.Next() {
		var id, cID int
		var trackingNumber, recipientName, recipientAddress, status string
		var weight float64
		errScan := rows.Scan(&id, &trackingNumber, &recipientName, &recipientAddress, &status, &weight, &cID)
		// Kalau error scan, kita print errornya apa, tapi data tetep diusahakan masuk
		if errScan != nil {
			fmt.Printf("[SCAN-ERROR] Waduh, tipe data di DB ada yang ga cocok: %v\n", errScan)
			continue
		}
		packages = append(packages, map[string]interface{}{
			"id":                id,
			"tracking_number":   trackingNumber,
			"recipient_name":    recipientName,
			"recipient_address": recipientAddress,
			"status":            status,
			"weight":            weight,
			"courier_id":        cID,
		})
		count++
	}
	// 🚨 PRINT HASIL AKHIR KE TERMINAL
	fmt.Printf("[HP-TRACKING] 📦 Ketemu %d paket untuk kurir ID %d\n\n", count, courierID)
	if packages == nil {
		packages = []map[string]interface{}{}
	}
	c.JSON(http.StatusOK, gin.H{"data": packages})
}

func GetCourierPackageByID(c *gin.Context) {
	// 1. Ambil token dari HP kurir
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Token mana token? Login dulu bos!"})
		return
	}
	tokenString := authHeader[len("Bearer "):]

	// 2. Cek keaslian token
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		return jwtSecret, nil
	})
	if err != nil || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Token expired atau ga valid"})
		return
	}

	// 3. Bongkar isi token buat dapet ID si kurir
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Gagal baca token"})
		return
	}
	courierID := int(claims["user_id"].(float64))

	// 4. Ambil id paket dari URL param
	packageID := c.Param("id")

	fmt.Printf("\n[HP-TRACKING] 📱 Kurir ID %d minta detail paket ID %s\n", courierID, packageID)

	// 5. Query satu paket, sekaligus pastikan paket ini emang punya si kurir ini
	//    (biar kurir A ga bisa intip paket kurir B cuma ganti id di URL)
	query := `
        SELECT 
            id, 
            COALESCE(tracking_number, ''), 
            COALESCE(recipient_name, ''), 
            COALESCE(recipient_address, ''), 
            COALESCE(status, ''), 
            COALESCE(weight, 0.0), 
            COALESCE(courier_id, 0)
        FROM packages 
        WHERE id = $1 AND courier_id = $2
    `
	row := config.DB.QueryRow(query, packageID, courierID)

	var id, cID int
	var trackingNumber, recipientName, recipientAddress, status string
	var weight float64

	errScan := row.Scan(&id, &trackingNumber, &recipientName, &recipientAddress, &status, &weight, &cID)
	if errScan != nil {
		fmt.Printf("[SCAN-ERROR] Paket ID %s ga ketemu atau bukan punya kurir ini: %v\n", packageID, errScan)
		c.JSON(http.StatusNotFound, gin.H{"error": "Paket tidak ditemukan"})
		return
	}

	fmt.Printf("[HP-TRACKING] 📦 Ketemu paket ID %d untuk kurir ID %d\n\n", id, courierID)

	pkg := map[string]interface{}{
		"id":                id,
		"tracking_number":   trackingNumber,
		"recipient_name":    recipientName,
		"recipient_address": recipientAddress,
		"status":            status,
		"weight":            weight,
		"courier_id":        cID,
	}

	c.JSON(http.StatusOK, gin.H{"data": pkg})
}

// ============================================================
// === FUNGSI KURIR: UPDATE STATUS PAKET JADI DELIVERED      ===
// ============================================================
type UpdatePackageStatusInput struct {
	Status        string  `json:"status"`
	Latitude      float64 `json:"latitude"`
	Longitude     float64 `json:"longitude"`
	ProofPhotoURL string  `json:"proof_photo_url"`
}

func UpdatePackageStatus(c *gin.Context) {
	packageID := c.Param("id")

	var input UpdatePackageStatusInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format data tidak valid: " + err.Error()})
		return
	}

	sqlStatement := `
        UPDATE packages 
        SET status = $1, proof_photo_url = $2 
        WHERE id = $3
    `

	result, err := config.DB.Exec(sqlStatement, input.Status, input.ProofPhotoURL, packageID)
	if err != nil {
		fmt.Printf("DATABASE ERROR (UPDATE PACKAGE STATUS): %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update status paket"})
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Paket tidak ditemukan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Status paket berhasil diupdate jadi " + input.Status})
}

// ============================================================
// === FUNGSI KURIR: UPDATE LOKASI LIVE TRACKING             ===
// ============================================================
type UpdateLocationInput struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

func UpdateLiveLocation(c *gin.Context) {
	courierID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Session tidak ditemukan"})
		return
	}

	var input UpdateLocationInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format data tidak valid: " + err.Error()})
		return
	}

	sqlStatement := `
        UPDATE users 
        SET current_latitude = $1, current_longitude = $2 
        WHERE id = $3
    `

	_, err := config.DB.Exec(sqlStatement, input.Latitude, input.Longitude, courierID)
	if err != nil {
		fmt.Printf("DATABASE ERROR (UPDATE LOCATION): %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update lokasi kurir"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Lokasi terupdate"})
}
