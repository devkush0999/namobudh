package httpapi

import (
	"bytes"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestTrace(t *testing.T) {
	var logs bytes.Buffer
	mux := http.NewServeMux()
	mux.HandleFunc("GET /private/{id}", func(http.ResponseWriter, *http.Request) { panic("private cause") })
	h := traced(mux, slog.New(slog.NewJSONHandler(&logs, nil)))
	w := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/private/secret-user?token=secret-value", nil)
	req.Header.Set("X-Request-ID", "secret-client")
	h.ServeHTTP(w, req)
	id := w.Header().Get("X-Request-ID")
	if w.Code != 500 || len(id) != 32 || !strings.Contains(logs.String(), id) || strings.Contains(logs.String(), "secret") || strings.Contains(logs.String(), "private cause") {
		t.Fatal(w.Code, logs.String())
	}
}
