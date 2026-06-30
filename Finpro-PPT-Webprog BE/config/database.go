package config

import (
	"database/sql"
	"fmt"
	"log"

	_ "github.com/lib/pq"
)

// Variabel global DB agar bisa diakses dari file lain (seperti controller nanti)
var DB *sql.DB

func ConnectDB() {
	// Ganti "PASSWORD_KAMU" dengan password PostgreSQL milikmu
	connStr := "host=localhost port=5432 user=postgres password=ruvyammar dbname=FINPRO-PPT-WEBPROG sslmode=disable"

	var err error
	DB, err = sql.Open("postgres", connStr)
	if err != nil {
		log.Fatal("Terjadi kesalahan saat mengatur koneksi:", err)
	}

	err = DB.Ping()
	if err != nil {
		log.Fatal("Gagal terhubung ke Database! Cek password atau nama database:", err)
	}

	fmt.Println("=== SUKSES: Backend Golang berhasil terhubung ke PostgreSQL tiki_bali! ===")
}
