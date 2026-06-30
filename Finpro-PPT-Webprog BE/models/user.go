package models

// Struktur data yang akan diterima dari React/Mobile saat register
type RegisterInput struct {
	Name        string `json:"name" binding:"required"`
	Email       string `json:"email" binding:"required,email"`
	Password    string `json:"password" binding:"required,min=6"`
	Role        string `json:"role" binding:"required"`
	PhoneNumber string `json:"phone_number"`
}

// Struktur data yang diterima saat user mencoba login
type LoginInput struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}
