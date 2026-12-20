package httpapi

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestWebOrigin(t *testing.T) {
	for _, tt := range []struct {
		config, origin, method string
		allowed                bool
	}{
		{"", "https://app.example", "OPTIONS", false}, {"*", "https://app.example", "GET", false},
		{"https://app.example", "https://app.example.evil", "OPTIONS", false},
		{"http://app.example", "http://app.example", "GET", false},
		{"https://app.example", "https://app.example", "GET", true},
		{"http://localhost:8081", "http://localhost:8081", "OPTIONS", true},
	} {
		r := httptest.NewRequest(tt.method, "/v1/profile/me", nil)
		r.Header.Set("Origin", tt.origin)
		r.Header.Set("Access-Control-Request-Method", "PATCH")
		w := httptest.NewRecorder()
		WithWebOrigin(http.NotFoundHandler(), tt.config).ServeHTTP(w, r)
		if (w.Header().Get("Access-Control-Allow-Origin") == tt.origin) != tt.allowed || (w.Code == 204) != (tt.allowed && tt.method == "OPTIONS") {
			t.Fatalf("unexpected CORS behavior for %+v", tt)
		}
	}
}
