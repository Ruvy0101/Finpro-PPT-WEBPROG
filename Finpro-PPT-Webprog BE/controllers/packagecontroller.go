package controllers

import (
	"Finpro-PPT-Webprog/config"
	"Finpro-PPT-Webprog/models"
	"bytes"
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

func CreatePackage(c *gin.Context) {
	var input models.CreatePackageInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	adminID := input.AdminID

	// 1. TANYA AI (Python) BUAT DAPET ZONA
	mlPayload := map[string]string{"address": input.RecipientAddress}
	mlBytes, _ := json.Marshal(mlPayload)

	// Nembak API Python di port 8001
	resp, err := http.Post("http://localhost:8001/predict", "application/json", bytes.NewBuffer(mlBytes))

	var predictedZone string
	if err == nil && resp.StatusCode == 200 {
		var mlResult map[string]string
		json.NewDecoder(resp.Body).Decode(&mlResult)
		predictedZone = mlResult["zone"]
		// 1. Babat habis semua embel-embel "Kurir_" atau "kurir_"
		predictedZone = strings.ReplaceAll(predictedZone, "Kurir_", "")
		predictedZone = strings.ReplaceAll(predictedZone, "kurir_", "")

		// 2. Ganti underscore "_" jadi spasi biar normal
		predictedZone = strings.ReplaceAll(predictedZone, "_", " ")

		// 3. Paksa jadi huruf KECIL SEMUA biar gampang nyocokinnya
		predictedZone = strings.ToLower(predictedZone)
		fmt.Printf("=> [CEK] AI Nebak Zona: '%s'\n", predictedZone)
		resp.Body.Close()
	} else {
		fmt.Printf("[DEBUG] AI Mati/Error: %v, pakai zona default\n", err)
		predictedZone = "Denpasar Barat" // Fallback kalau AI mati
	}

	// 2. CARI KURIR AKTIF DI ZONA TERSEBUT
	var assignedCourierID sql.NullInt64
	var finalStatus = "pending"

	// Query cari 1 kurir status 'Aktif' sesuai zona prediksi AI
	errCourier := config.DB.QueryRow(`
		SELECT id FROM users 
		WHERE role = 'courier' AND status = 'Aktif' AND zone = $1 
		LIMIT 1
	`, predictedZone).Scan(&assignedCourierID)

	// Kalau dapet kurir, status langsung diganti
	if errCourier == nil && assignedCourierID.Valid {
		finalStatus = "on_delivery"

		// 🚨 TAMBAHIN INI BIAR TERMINALNYA BISA NGOMONG PAS AI KERJA:
		fmt.Printf("=> [AUTO-ASSIGN AI] Keren! Paket otomatis ditugaskan ke Kurir ID: %d\n\n", assignedCourierID.Int64)

	} else {
		// 🚨 TAMBAHIN INI JUGA BUAT JAGA-JAGA KALAU KURIR DI ZONA ITU LAGI KOSONG
		fmt.Printf("=> [AUTO-ASSIGN AI] Kurir di zona '%s' lagi kosong/gak aktif. Paket masuk Pending.\n\n", predictedZone)
	}

	// 3. SIMPAN KE DATABASE (Tanpa perlu alter table)
	sqlStatement := `
    INSERT INTO packages (tracking_number, customer_id, recipient_name, recipient_address, weight, shipping_cost, status, courier_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING id
`

	var newPackageID int
	err = config.DB.QueryRow(
		sqlStatement,
		input.TrackingNumber,
		adminID,                // Masuk ke $2 (customer_id)
		input.RecipientName,    // Masuk ke $3 (recipient_name)
		input.RecipientAddress, // Masuk ke $4 (recipient_address)
		input.Weight,           // Masuk ke $5 (weight)
		10000,                  // Masuk ke $6 (shipping_cost)
		finalStatus,            // Masuk ke $7 (status)
		assignedCourierID,      // Masuk ke $8 (courier_id)
	).Scan(&newPackageID)

	if err != nil {
		fmt.Printf("ERROR DB TERJADI: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "DB Error: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":          "Paket berhasil diproses!",
		"package_id":       newPackageID,
		"ml_zone":          predictedZone,
		"courier_assigned": assignedCourierID.Valid,
	})
}

// === FUNGSI MENAMPILKAN SEMUA PAKET ===
func GetAllPackages(c *gin.Context) {
	// KITA JOIN tabel packages dengan users buat narik 'zone' (nama cabang) si Admin
	rows, err := config.DB.Query(`
		SELECT p.id, p.tracking_number, p.recipient_name, p.recipient_address, p.weight, p.shipping_cost, p.status, p.courier_id, COALESCE(u.zone, 'Teuku Umar') as origin
		FROM packages p
		LEFT JOIN users u ON p.customer_id = u.id
		ORDER BY p.created_at DESC
	`)

	if err != nil {
		fmt.Printf("ERROR GET ALL: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data paket"})
		return
	}
	defer rows.Close()

	var packages []models.PackageResponse

	for rows.Next() {
		var pkg models.PackageResponse
		var courierID sql.NullInt64
		var origin sql.NullString // Nangkep nama cabang

		// Pastiin jumlah dan urutan Scan SAMA PERSIS kayak query SELECT di atas
		err := rows.Scan(&pkg.ID, &pkg.TrackingNumber, &pkg.RecipientName, &pkg.RecipientAddress, &pkg.Weight, &pkg.ShippingCost, &pkg.Status, &courierID, &origin)
		if err != nil {
			fmt.Printf("ERROR SCAN: %v\n", err)
			continue
		}

		if courierID.Valid {
			id := int(courierID.Int64)
			pkg.CourierID = &id
		}

		if origin.Valid {
			pkg.Origin = origin.String
		}

		packages = append(packages, pkg)
	}

	c.JSON(http.StatusOK, gin.H{"data": packages})
}

func AssignCourier(c *gin.Context) {
	packageID := c.Param("id")

	var input models.AssignCourierInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data ga valid: " + err.Error()})
		return
	}

	// 🚨 CEK 1: Kita print ke terminal biar kelihatan
	fmt.Printf("\n[DEBUG] Mau assign paket '%s' ke Kurir ID: %d\n", packageID, input.CourierID)

	if input.CourierID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID Kurir 0! Fix penamaan JSON di React & Go lu beda."})
		return
	}

	// 🚨 CEK 2: Udah bener pake tracking_number
	sqlStatement := `
		UPDATE packages 
		SET courier_id = $1, status = 'on_delivery' 
		WHERE tracking_number = $2
	`

	result, err := config.DB.Exec(sqlStatement, input.CourierID, packageID)

	// 🚨 CEK 3: Lempar error asli dari PostgreSQL ke React
	if err != nil {
		fmt.Printf("[DEBUG] DB Error: %v\n\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database Nolak: " + err.Error()})
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Resi " + packageID + " nggak ketemu di DB!"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Paket berhasil ditugaskan ke kurir!"})
}

func DeletePackage(c *gin.Context) {
	id := c.Param("id") // Nilai ini berisi resi teks seperti "TIKI-MLG-123"

	// Ganti "WHERE id = $1" menjadi "WHERE tracking_number = $1"
	sqlStatement := `DELETE FROM packages WHERE tracking_number = $1`

	_, err := config.DB.Exec(sqlStatement, id)
	if err != nil {
		fmt.Printf("[DEBUG] Gagal menghapus paket: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus data dari database: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Paket berhasil dihapus permanen!"})
}

func AdminUpdatePackageStatus(c *gin.Context) {
	packageID := c.Param("id") // Menangkap resi seperti TIKI-DPS-006

	var input struct {
		Status string `json:"status"`
	}

	// Baca payload dari Frontend
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Payload tidak valid"})
		return
	}

	// Eksekusi query UPDATE ke PostgreSQL
	sqlStatement := `UPDATE packages SET status = $1 WHERE tracking_number = $2`
	result, err := config.DB.Exec(sqlStatement, input.Status, packageID)

	if err != nil {
		fmt.Printf("Gagal update status: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update database"})
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Paket tidak ditemukan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Status berhasil diperbarui!"})
}

// Struktur payload untuk menerima data dari React FE
// ============================================================
// === FUNGSI ADMIN: BULK ASSIGN (MASSAL) KE KURIR          ===
// ============================================================
func BulkAssignCourier(c *gin.Context) {
	var input struct {
		TrackingNumbers []string `json:"tracking_numbers"`
		CourierID       int      `json:"courier_id"`
	}

	// 1. Tangkap payload dari React
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data payload tidak valid!"})
		return
	}

	// 2. Validasi
	if len(input.TrackingNumbers) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tidak ada paket yang dipilih!"})
		return
	}
	if input.CourierID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Kurir belum dipilih!"})
		return
	}

	// 3. Gunakan Transaksi DB agar aman (Kalau 1 gagal, gagal semua. Kalau sukses, sukses semua)
	tx, err := config.DB.Begin()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memulai transaksi database"})
		return
	}

	// 4. Update status paket satu per satu berdasarkan array resi yang dikirim FE
	for _, resi := range input.TrackingNumbers {
		_, err := tx.Exec(`UPDATE packages SET courier_id = $1, status = 'on_delivery' WHERE tracking_number = $2`, input.CourierID, resi)
		if err != nil {
			tx.Rollback() // Batalkan semua jika ada 1 yang error
			fmt.Printf("Gagal bulk assign resi %s: %v\n", resi, err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memperbarui resi: " + resi})
			return
		}
	}

	// 5. Simpan perubahan (Commit)
	err = tx.Commit()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan perubahan massal ke database"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": fmt.Sprintf("Sukses! %d paket telah diserahkan ke kurir.", len(input.TrackingNumbers))})
}

// ============================================================
// === FUNGSI MENGAMBIL 500+ KOTA DARI RAJAONGKIR (ANTI-BADAI) ===
// ============================================================
func GetCities(c *gin.Context) {
	apiKey := "MASUKKAN_API_KEY_ANDA_DISINI"

	req, _ := http.NewRequest("GET", "https://api.rajaongkir.com/starter/city", nil)
	req.Header.Add("key", apiKey)

	// KITA BATASI WAKTU TUNGGU! Maksimal 5 detik. Kalau lebih dari itu, anggap gagal/timeout.
	client := &http.Client{
		Timeout: 5 * time.Second,
	}

	res, err := client.Do(req)

	// Jika koneksi sukses DAN RajaOngkir membalas dengan status 200 (OK)
	if err == nil && res.StatusCode == http.StatusOK {
		defer res.Body.Close()
		var result map[string]interface{}
		if errDecode := json.NewDecoder(res.Body).Decode(&result); errDecode == nil {
			c.JSON(http.StatusOK, result)
			return // Keluar dari fungsi, sukses!
		}
	}

	// ========================================================================
	// JIKA ERROR / TIMEOUT (Internet jelek, API Down, atau Diblokir),
	// KITA GUNAKAN DATA DARURAT INI AGAR FRONTEND TIDAK ERROR (BLANK).
	// ========================================================================
	fmt.Println("⚠️ [WARNING] Gagal akses RajaOngkir. Menggunakan Data Kota Darurat!")

	// Simulasi respons JSON persis seperti format asli RajaOngkir
	fallbackData := map[string]interface{}{
		"rajaongkir": map[string]interface{}{
			"results": []map[string]interface{}{
				{"city_id": "114", "province": "Bali", "type": "Kota", "city_name": "Denpasar"},
				{"city_id": "17", "province": "Bali", "type": "Kabupaten", "city_name": "Badung"},
				{"city_id": "128", "province": "Bali", "type": "Kabupaten", "city_name": "Gianyar"},
				{"city_id": "447", "province": "Bali", "type": "Kabupaten", "city_name": "Tabanan"},
				{"city_id": "161", "province": "Bali", "type": "Kabupaten", "city_name": "Jembrana"},
				{"city_id": "152", "province": "DKI Jakarta", "type": "Kota", "city_name": "Jakarta Pusat"},
				{"city_id": "444", "province": "Jawa Timur", "type": "Kota", "city_name": "Surabaya"},
				{"city_id": "278", "province": "Nusa Tenggara Barat (NTB)", "type": "Kota", "city_name": "Mataram"},
			},
		},
	}

	c.JSON(http.StatusOK, fallbackData)
}
