package models

type CreatePackageInput struct {
	TrackingNumber   string  `json:"tracking_number" binding:"required"`
	RecipientName    string  `json:"recipient_name" binding:"required"`
	RecipientAddress string  `json:"recipient_address" binding:"required"`
	Weight           float64 `json:"weight" binding:"required"`
	ShippingCost     float64 `json:"shipping_cost" binding:"required"`
	AdminID          int     `json:"admin_id" binding:"required"`
}

// Format untuk menampilkan data paket ke frontend
type PackageResponse struct {
	ID               int     `json:"id"`
	TrackingNumber   string  `json:"tracking_number"`
	RecipientName    string  `json:"recipient_name"`
	RecipientAddress string  `json:"recipient_address"`
	Weight           float64 `json:"weight"`
	ShippingCost     float64 `json:"shipping_cost"`
	Status           string  `json:"status"`
	CourierID        *int    `json:"courier_id"` // Menggunakan pointer (*) agar bisa bernilai null jika kurir belum di-assign
	Origin           string  `json:"origin"`     // Nama cabang asal paket
}

// Format saat Admin memberikan tugas ke kurir
type AssignCourierInput struct {
	CourierID int `json:"courier_id" binding:"required"`
}

// Format saat kurir meng-update status dan koordinat dari HP
type UpdateStatusInput struct {
	Status        string  `json:"status" binding:"required"`
	Latitude      float64 `json:"latitude"`
	Longitude     float64 `json:"longitude"`
	ProofPhotoURL string  `json:"proof_photo_url"` // Bisa kosong jika belum sampai
}

// Format untuk menerima data cek ongkir
type ShippingCostInput struct {
	Origin      string `json:"origin"`      // ID Kota Asal (cth: "114" untuk Denpasar)
	Destination string `json:"destination"` // ID Kota Tujuan (cth: "152" untuk Jakarta Barat)
	Weight      int    `json:"weight"`      // Berat dalam GRAM (RajaOngkir pakai gram)
	Courier     string `json:"courier"`     // Kode kurir: "tiki", "jne", "pos"
}

// Format untuk menerima data klaim barang rusak
type ClaimInput struct {
	TrackingNumber string `json:"tracking_number" binding:"required"`
	Description    string `json:"description" binding:"required"`
}
