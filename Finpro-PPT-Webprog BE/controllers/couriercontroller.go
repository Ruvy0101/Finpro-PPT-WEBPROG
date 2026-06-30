package controllers

import (
	"Finpro-PPT-Webprog/config"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// Struktur untuk menangkap data dari form Registrasi Kurir Baru di React
type CourierInput struct {
	Name        string `json:"name"`
	PhoneNumber string `json:"phone_number"`
	Zone        string `json:"zone"`
	Email       string `json:"email"`
	Password    string `json:"password"`
}

// Struktur untuk standarisasi response data Kurir ke React
type CourierResponse struct {
	ID          int    `json:"id"`
	Name        string `json:"name"`
	PhoneNumber string `json:"phone_number"`
	Zone        string `json:"zone,omitempty"`
	Status      string `json:"status"`
}

// Struktur untuk mengambil paket milik kurir tertentu
type MyPackage struct {
	ID               int     `json:"id"`
	TrackingNumber   string  `json:"tracking_number"`
	RecipientName    string  `json:"recipient_name"`
	RecipientAddress string  `json:"recipient_address"`
	Weight           float64 `json:"weight"`
	Status           string  `json:"status"`
}

// Struktur untuk standarisasi respon riwayat pengiriman yang cocok dengan React FE
type HistoryRow struct {
	ID            string    `json:"id"`
	Item          string    `json:"item"`
	Weight        float64   `json:"weight"`
	Customer      string    `json:"customer"`
	Destination   string    `json:"destination"`
	CourierID     int       `json:"courierId"`
	CourierName   string    `json:"courierName"`
	CourierZone   string    `json:"courierZone"`
	DateCompleted time.Time `json:"dateCompleted"`
}

// ============================================================
// === FUNGSI ADMIN: MENAMBAH KURIR BARU KE DATABASE       ===
// ============================================================
func CreateCourier(c *gin.Context) {
	var input CourierInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format data tidak valid: " + err.Error()})
		return
	}

	fmt.Printf("Data Payload dari React: %+v\n", input)

	sqlStatement := `
        INSERT INTO users (name, phone_number, email, password_hash, role, zone, status) 
        VALUES ($1, $2, $3, $4, 'courier', $5, 'Aktif')
        RETURNING id
    `

	var newCourierID int
	err := config.DB.QueryRow(sqlStatement, input.Name, input.PhoneNumber, input.Email, input.Password, input.Zone).Scan(&newCourierID)
	if err != nil {
		fmt.Printf("DATABASE ERROR (INSERT USER): %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan ke database (users)"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Kurir berhasil didaftarkan ke armada Bali",
		"data": CourierResponse{
			ID:          newCourierID,
			Name:        input.Name,
			PhoneNumber: input.PhoneNumber,
			Zone:        input.Zone,
			Status:      "Aktif",
		},
	})
}

// ============================================================
// === FUNGSI ADMIN: MENGAMBIL SEMUA DAFTAR KURIR           ===
// ============================================================
func GetCouriers(c *gin.Context) {
	rows, err := config.DB.Query(`
        SELECT id, name, COALESCE(phone_number, '') as phone_number, COALESCE(zone, 'Belum Diatur') as zone, COALESCE(status, 'Aktif') as status
        FROM users 
        WHERE role = 'courier' 
        ORDER BY created_at DESC
    `)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data kurir: " + err.Error()})
		return
	}
	defer rows.Close()

	var couriers []CourierResponse
	for rows.Next() {
		var courier CourierResponse
		err := rows.Scan(&courier.ID, &courier.Name, &courier.PhoneNumber, &courier.Zone, &courier.Status)
		if err != nil {
			continue
		}
		couriers = append(couriers, courier)
	}

	if couriers == nil {
		couriers = []CourierResponse{}
	}

	c.JSON(http.StatusOK, gin.H{"data": couriers})
}

// ============================================================
// === FUNGSI KURIR: MELIHAT PAKET BAWAANNYA (MOBILE/APPS)  ===
// ============================================================
func GetMyPackages(c *gin.Context) {
	userRole, exists := c.Get("role")
	if !exists || userRole != "Courier" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Akses ditolak"})
		return
	}

	courierID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Session tidak ditemukan"})
		return
	}

	rows, err := config.DB.Query(`
        SELECT id, layanan_antar, nama_penerima, alamat_tujuan, berat, status 
        FROM packages 
        WHERE courier_id = $1 
        ORDER BY tanggal_kirim DESC
    `, courierID)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data: " + err.Error()})
		return
	}
	defer rows.Close()

	var packages []MyPackage
	for rows.Next() {
		var pkg MyPackage
		err := rows.Scan(&pkg.ID, &pkg.TrackingNumber, &pkg.RecipientName, &pkg.RecipientAddress, &pkg.Weight, &pkg.Status)
		if err != nil {
			fmt.Printf("SCAN ERROR (MY PACKAGES): %v\n", err)
			continue
		}
		packages = append(packages, pkg)
	}

	if packages == nil {
		packages = []MyPackage{}
	}
	c.JSON(http.StatusOK, gin.H{"data": packages})
}

// ============================================================
// === FUNGSI ADMIN: MENGHAPUS KURIR                        ===
// ============================================================
func DeleteCourier(c *gin.Context) {
	id := c.Param("id")

	sqlStatement := `DELETE FROM users WHERE id = $1 AND role = 'courier'`

	result, err := config.DB.Exec(sqlStatement, id)
	if err != nil {
		fmt.Printf("DATABASE ERROR (DELETE USER): %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus data kurir"})
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Kurir tidak ditemukan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Kurir berhasil dihapus dari sistem"})
}

// ============================================================
// === FUNGSI ADMIN: METRICS DASHBOARD RINGKASAN            ===
// ============================================================
func GetDashboardSummary(c *gin.Context) {
	var totalTerkirim int64
	var stockPaketAktif int64
	var totalPendapatan float64

	// 1. Hitung Semua Paket Terkirim (Filter CURRENT_DATE gue hapus biar data 13 Juni lu kebaca)
	err := config.DB.QueryRow("SELECT COUNT(id) FROM packages WHERE status = 'delivered'").Scan(&totalTerkirim)
	if err != nil {
		totalTerkirim = 0
	}

	// 2. Hitung Stock Paket (Total paket di DB yang statusnya pending / belum terkirim)
	err = config.DB.QueryRow("SELECT COUNT(id) FROM packages WHERE status != 'delivered'").Scan(&stockPaketAktif)
	if err != nil {
		stockPaketAktif = 0
	}

	// 3. Hitung Pendapatan Asli (Jumlahin kolom shipping_cost dari paket yang udah delivered)
	err = config.DB.QueryRow("SELECT COALESCE(SUM(shipping_cost), 0) FROM packages WHERE status = 'delivered'").Scan(&totalPendapatan)
	if err != nil {
		totalPendapatan = 0
	}

	// Mengirimkan Response JSON ke React
	c.JSON(http.StatusOK, gin.H{
		"paket_terkirim_hari_ini": totalTerkirim,
		"target_harian":           170, // Kalau mau dinamis, besok-besok lu bikin tabel khusus target
		"stock_paket_aktif":       stockPaketAktif,
		"total_pendapatan":        totalPendapatan,
	})
}

// ============================================================
// === FUNGSI ADMIN: AKTIVITAS SISTEM TERBARU               ===
// ============================================================
// Struktur untuk standarisasi response Aktivitas Sistem
type SystemActivity struct {
	Description string    `json:"description"`
	Status      string    `json:"status"` // Contoh: "Selesai", "Baru"
	Time        time.Time `json:"time"`
}

func GetRecentActivities(c *gin.Context) {
	// Kita mengambil 5 paket terakhir yang masuk atau diupdate dari DB
	queryStr := `
        SELECT 
            p.tracking_number, 
            p.status, 
            COALESCE(u.name, 'Sistem') as courier_name,
            p.created_at
        FROM packages p
        LEFT JOIN users u ON p.courier_id = u.id
        ORDER BY p.created_at DESC
        LIMIT 5
    `

	rows, err := config.DB.Query(queryStr)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data aktivitas: " + err.Error()})
		return
	}
	defer rows.Close()

	var activities []SystemActivity

	for rows.Next() {
		var resi, status, courierName string
		var createdAt time.Time

		err := rows.Scan(&resi, &status, &courierName, &createdAt)
		if err != nil {
			continue
		}

		// Merangkai kalimat aktivitas berdasarkan status paket
		var desc string
		var badgeStatus string

		if status == "delivered" {
			desc = fmt.Sprintf("Manifes %s diselesaikan oleh Kurir %s", resi, courierName)
			badgeStatus = "Disetujui"
		} else {
			desc = fmt.Sprintf("Paket baru %s ditambahkan ke sistem", resi)
			badgeStatus = "Baru saja"
		}

		activities = append(activities, SystemActivity{
			Description: desc,
			Status:      badgeStatus,
			Time:        createdAt,
		})
	}

	if activities == nil {
		activities = []SystemActivity{}
	}

	c.JSON(http.StatusOK, gin.H{"data": activities})
}

func GetPackagesHistory(c *gin.Context) {
	// Query ngambil data paket yang sudah selesai (atau semua paket sesuai kebutuhan tabel lu)
	rows, err := config.DB.Query(`
		SELECT 
			p.tracking_number, 
			COALESCE(p.recipient_name, 'Paket') as item, 
			p.weight, 
			COALESCE(p.recipient_name, '-') as customer, 
			p.recipient_address, 
			COALESCE(p.courier_id, 0), 
			COALESCE(u.name, 'Sistem'), 
			COALESCE(u.zone, 'Belum Diatur'), 
			p.created_at
		FROM packages p
		LEFT JOIN users u ON p.courier_id = u.id
		ORDER BY p.created_at DESC
	`)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal query data history: " + err.Error()})
		return
	}
	defer rows.Close()

	var history []HistoryRow
	for rows.Next() {
		var h HistoryRow
		// Scan data sesuai urutan SELECT di atas ke dalam struct HistoryRow
		err := rows.Scan(
			&h.ID,
			&h.Item,
			&h.Weight,
			&h.Customer,
			&h.Destination,
			&h.CourierID,
			&h.CourierName,
			&h.CourierZone,
			&h.DateCompleted,
		)
		if err != nil {
			continue
		}
		history = append(history, h)
	}

	if history == nil {
		history = []HistoryRow{}
	}

	// Return datanya dibungkus key "data" biar dibaca sama React lu
	c.JSON(http.StatusOK, gin.H{"data": history})
}
