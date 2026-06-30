package controllers

import (
	"Finpro-PPT-Webprog/config"
	"Finpro-PPT-Webprog/models"
	"database/sql"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// === 1. FITUR CEK RESI & LIVE TRACKING ===
func CheckTracking(c *gin.Context) {
	trackingNumber := c.Param("tracking_number")

	// Ambil data paket utama
	var pkg struct {
		ID               int
		TrackingNumber   string
		RecipientName    string
		RecipientAddress string
		Status           string
	}

	err := config.DB.QueryRow(`
		SELECT id, tracking_number, recipient_name, recipient_address, status 
		FROM packages WHERE tracking_number = $1`, trackingNumber).
		Scan(&pkg.ID, &pkg.TrackingNumber, &pkg.RecipientName, &pkg.RecipientAddress, &pkg.Status)

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Nomor resi tidak ditemukan"})
		return
	}

	// Ambil riwayat perjalanan (logs) untuk tracking dari yang terbaru
	rows, err := config.DB.Query(`
		SELECT status_update, latitude, longitude, proof_photo_url, created_at 
		FROM package_tracking_logs WHERE package_id = $1 ORDER BY created_at DESC`, pkg.ID)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil riwayat tracking"})
		return
	}
	defer rows.Close()

	type TrackingLog struct {
		StatusUpdate  string    `json:"status_update"`
		Latitude      *float64  `json:"latitude"`
		Longitude     *float64  `json:"longitude"`
		ProofPhotoURL *string   `json:"proof_photo_url"`
		CreatedAt     time.Time `json:"created_at"`
	}

	var logs []TrackingLog
	for rows.Next() {
		var logItem TrackingLog
		var lat, long sql.NullFloat64
		var photo sql.NullString

		err := rows.Scan(&logItem.StatusUpdate, &lat, &long, &photo, &logItem.CreatedAt)
		if err == nil {
			if lat.Valid {
				logItem.Latitude = &lat.Float64
			}
			if long.Valid {
				logItem.Longitude = &long.Float64
			}
			if photo.Valid {
				logItem.ProofPhotoURL = &photo.String
			}
			logs = append(logs, logItem)
		}
	}

	// Kirim data gabungan ke website customer
	c.JSON(http.StatusOK, gin.H{
		"package_info":     pkg,
		"tracking_history": logs,
	})
}

// === 2. FITUR CEK ONGKIR & ESTIMASI ===
func CheckShippingCost(c *gin.Context) {
	var input models.ShippingCostInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Logika tarif sederhana (Misal: per kg Rp 10.000 ke seluruh Bali)
	// Kamu bisa kembangkan ini menggunakan kondisi jangkauan wilayah wilayah Bali nanti
	baseTariff := 10000.0
	totalCost := input.Weight * baseTariff
	estimasi := "1-2 Hari (Reguler TIKI Bali)"

	c.JSON(http.StatusOK, gin.H{
		"destination":   input.Destination,
		"weight":        input.Weight,
		"shipping_cost": totalCost,
		"estimation":    estimasi,
	})
}

// === 3. FITUR KLAIM BARANG RUSAK ===
func CreateClaim(c *gin.Context) {
	var input models.ClaimInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Cari ID paket berdasarkan nomor resi yang diinput customer
	var packageID int
	err := config.DB.QueryRow("SELECT id FROM packages WHERE tracking_number = $1", input.TrackingNumber).Scan(&packageID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Gagal mengajukan klaim, nomor resi tidak valid"})
		return
	}

	// Masukkan data ke tabel claims
	_, err = config.DB.Exec(`
		INSERT INTO claims (package_id, description, claim_status) 
		VALUES ($1, $2, 'submitted')`, packageID, input.Description)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengirim pengajuan klaim"})
		return
	}

	// Update juga status paket utama menjadi 'claimed'
	config.DB.Exec("UPDATE packages SET status = 'claimed' WHERE id = $1", packageID)

	c.JSON(http.StatusOK, gin.H{"message": "Laporan kerusakan barang berhasil dikirim. Admin akan segera memeriksa!"})
}
