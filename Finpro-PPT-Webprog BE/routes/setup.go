package routes

import (
	"Finpro-PPT-Webprog/controllers"
	"Finpro-PPT-Webprog/middlewares"
	"net/http"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func SetupRouter() *gin.Engine {
	router := gin.Default()

	// Konfigurasi CORS agar React (Port 3000 / 5173) bisa berkomunikasi dengan Go Backend tanpa diblokir browser
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://localhost:5173", "http://192.168.100.44:3000", "http://192.168.100.44:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Endpoint pengetesan status server API
	router.GET("/api/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "Halo! Arsitektur Backend TIKI sudah rapi!"})
	})

	// === RUTE PUBLIK & ADMIN (Tanpa Token - Bebas diakses React Dashboard Manajemen) ===
	router.POST("/api/register", controllers.Register)
	router.POST("/api/login", controllers.Login)
	router.POST("/api/courier/login", controllers.LoginCourier)
	router.GET("/api/public/track/:tracking_number", controllers.CheckTracking)
	router.POST("/api/public/shipping-cost", controllers.CheckShippingCost)
	router.POST("/api/public/claims", controllers.CreateClaim)
	router.GET("/api/public/cities", controllers.GetCities)

	// Manajemen Paket Kiriman (Admin)
	router.POST("/api/packages", controllers.CreatePackage)
	router.GET("/api/packages", controllers.GetAllPackages)
	router.PUT("/api/packages/bulk-assign", controllers.BulkAssignCourier)
	router.PUT("/api/packages/:id/assign", controllers.AssignCourier)
	router.PUT("/api/packages/:id/status", controllers.AdminUpdatePackageStatus) // <-- TAMBAHKAN BARIS INI
	router.DELETE("/api/packages/:id", controllers.DeletePackage)

	// Manajemen Armada Kurir (Rute yang dihubungkan dengan form React Mas)
	router.POST("/api/couriers", controllers.CreateCourier) // Jalur menyimpan kurir baru
	router.GET("/api/couriers", controllers.GetCouriers)    // Jalur menampilkan list driver aktif
	router.DELETE("/api/couriers/:id", controllers.DeleteCourier)

	protected := router.Group("/api")
	protected.Use(middlewares.RequireAuth)
	{
		protected.GET("/courier/packages", controllers.GetCourierPackages)
		protected.GET("/courier/packages/:id", controllers.GetCourierPackageByID)
		protected.PUT("/courier/packages/:id/status", controllers.UpdatePackageStatus)
		protected.PUT("/courier/location", controllers.UpdateLiveLocation)
	}

	// Tambahkan rute ini di dalam setup rute kamu
	router.GET("/dashboard/summary", controllers.GetDashboardSummary)
	router.GET("/api/packages/history", controllers.GetPackagesHistory)

	router.GET("/dashboard/activities", controllers.GetRecentActivities)
	// Endpoint WebSocket (Gunakan GET)
	router.GET("/ws/track/:resi", controllers.TrackPackageLive)

	// Endpoint HTTP biasa untuk aplikasi kurir mengirim koordinat
	router.POST("/api/courier/location", controllers.UpdateCourierLocation)

	return router
}
