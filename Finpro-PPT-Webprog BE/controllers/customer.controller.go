package controllers

import (
	"Finpro-PPT-Webprog/config"
	"Finpro-PPT-Webprog/models"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	// package lainnya...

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

	// 1. Siapkan data untuk dikirim ke RajaOngkir (Format x-www-form-urlencoded)
	data := url.Values{}
	data.Set("origin", input.Origin)
	data.Set("destination", input.Destination)
	data.Set("weight", strconv.Itoa(input.Weight))
	data.Set("courier", input.Courier)

	// 2. Buat HTTP Request ke RajaOngkir
	req, err := http.NewRequest("POST", "https://api.rajaongkir.com/starter/cost", strings.NewReader(data.Encode()))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat request"})
		return
	}

	// 3. Tambahkan Header API Key RajaOngkir milikmu
	req.Header.Add("key", "API_KEY_RAJAONGKIR_KAMU") // <-- PASTIKAN ISI API KEY DISINI
	req.Header.Add("content-type", "application/x-www-form-urlencoded")

	// 4. Eksekusi Request DENGAN TIMEOUT (Jaring Pengaman)
	client := &http.Client{
		Timeout: 2 * time.Second, // Batasi 5 detik agar server Go tidak crash
	}
	res, err := client.Do(req)

	// 5. JIKA KONEKSI SUKSES KE RAJAONGKIR (Internet Lancar & Tidak Diblokir)
	if err == nil && res.StatusCode == http.StatusOK {
		defer res.Body.Close()
		body, _ := io.ReadAll(res.Body)
		var result map[string]interface{}
		json.Unmarshal(body, &result)
		c.JSON(http.StatusOK, result)
		return // Selesai, keluar dari fungsi
	}

	// ========================================================================
	// 6. JIKA TIMEOUT / ERROR -> MASUK LOGIKA SIMULASI JARAK (FALLBACK DUMMY)
	// ========================================================================
	fmt.Println("⚠️ [WARNING] Gagal akses /cost RajaOngkir. Menggunakan Simulasi Jarak Lokal!")

	// Konversi gram ke Kg
	weightInKg := float64(input.Weight) / 1000.0
	if weightInKg < 1.0 {
		weightInKg = 1.0 // Minimal dihitung 1 Kg
	}

	tarifDasarPerKg := 15000.0
	biayaJarak := 0.0
	estimasiWaktu := "2-3 Hari"

	// --- TRIK JARAK DUMMY DINAMIS ---
	// Ubah string ID Kota ke angka integer
	originID, _ := strconv.Atoi(input.Origin)
	destID, _ := strconv.Atoi(input.Destination)

	// Cari selisih angka antara kota asal dan tujuan (absolut)
	selisihID := originID - destID
	if selisihID < 0 {
		selisihID = -selisihID // Ubah minus jadi plus
	}

	// Logika Dummy:
	if selisihID == 0 {
		// Jika asal dan tujuan sama persis
		biayaJarak = 5000.0
		estimasiWaktu = "1 Hari"
	} else {
		// Semakin jauh selisih ID kotanya, semakin mahal harganya secara otomatis
		// Contoh: Selisih ID 30 * 400 = 12000 + 15000 = 27000
		biayaJarak = float64(selisihID*400) + 15000.0

		// Ubah-ubah hari secara dummy berdasarkan selisih
		if selisihID > 100 {
			estimasiWaktu = "4-5 Hari"
		} else {
			estimasiWaktu = "2-3 Hari"
		}
	}

	// Total akhir = (Berat x Tarif Dasar) + Biaya Jarak Dummy
	totalOngkir := (weightInKg * tarifDasarPerKg) + biayaJarak

	// 7. Buat format JSON darurat yang struktur datanya mirip persis dengan RajaOngkir
	fallbackCostData := map[string]interface{}{
		"rajaongkir": map[string]interface{}{
			"results": []map[string]interface{}{
				{
					"code": input.Courier,
					"name": "Simulasi Kurir Darurat",
					"costs": []map[string]interface{}{
						{
							"service":     "REG (Simulasi)",
							"description": "Layanan Reguler Darurat",
							"cost": []map[string]interface{}{
								{
									"value": totalOngkir,
									"etd":   estimasiWaktu,
									"note":  "",
								},
							},
						},
					},
				},
			},
		},
	}

	c.JSON(http.StatusOK, fallbackCostData)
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
