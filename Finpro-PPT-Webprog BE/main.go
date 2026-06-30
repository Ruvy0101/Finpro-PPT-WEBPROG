package main

import (
	// Memanggil folder config dan routes dari dalam module-mu sendiri
	"Finpro-PPT-Webprog/config"
	"Finpro-PPT-Webprog/routes"
)

func main() {
	// 1. Jalankan koneksi database
	config.ConnectDB()

	// 2. Siapkan router (endpoint)
	router := routes.SetupRouter()

	// 3. Nyalakan server di port 8080
	router.Run(":8080")
}
