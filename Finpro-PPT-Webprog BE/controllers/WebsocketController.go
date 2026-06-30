package controllers

import (
	"log"
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

// Gunakan Mutex & Slice agar 1 Resi bisa dipantau oleh banyak HP sekaligus tanpa saling tendang
var wsMutex sync.Mutex
var clients = make(map[string][]*websocket.Conn)

// 1. DIPAKAI PELANGGAN: Masuk ke kamar obrolan Nomor Resi tertentu
func TrackPackageLive(c *gin.Context) {
	trackingNumber := c.Param("resi")

	ws, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Println("Gagal upgrade ke WebSocket:", err)
		return
	}

	wsMutex.Lock()
	clients[trackingNumber] = append(clients[trackingNumber], ws)
	wsMutex.Unlock()

	for {
		if _, _, err := ws.ReadMessage(); err != nil {
			wsMutex.Lock()
			conns := clients[trackingNumber]
			for i, conn := range conns {
				if conn == ws {
					clients[trackingNumber] = append(conns[:i], conns[i+1:]...)
					break
				}
			}
			wsMutex.Unlock()
			ws.Close()
			break
		}
	}
}

// Format payload yang harus dikirim dari HP Expo Kurir
type LocationUpdate struct {
	TrackingNumber string  `json:"tracking_number"`
	Lat            float64 `json:"lat"`
	Lng            float64 `json:"lng"`
}

// 2. DIPAKAI KURIR: Menembak koordinat GPS secara berkala lewat HTTP PUT
func UpdateCourierLocation(c *gin.Context) {
	var loc LocationUpdate
	if err := c.ShouldBindJSON(&loc); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format JSON salah: " + err.Error()})
		return
	}

	log.Printf("1. HP Kurir ngirim resi: '%s'\n", loc.TrackingNumber)

	wsMutex.Lock()
	conns, exists := clients[loc.TrackingNumber]

	log.Printf("2. Apakah resi '%s' lagi dibuka di website? %v\n", loc.TrackingNumber, exists)
	log.Printf("3. Daftar resi yang lagi online di memori: %v\n", clients)

	if exists {
		for _, conn := range conns {
			// Mengirim ulang data koordinat baru ke setiap orang yang sedang membuka resi ini
			err := conn.WriteJSON(loc)
			if err != nil {
				log.Println("Gagal mengirim ke websocket:", err)
			}
		}
	}
	wsMutex.Unlock()

	c.JSON(http.StatusOK, gin.H{"status": "Lokasi berhasil dipancarkan ke Pelanggan"})
}
