package httpapi

import (
	"crypto/rand"
	"encoding/hex"
	"log/slog"
	"net/http"
	"time"
)

type statusWriter struct {
	http.ResponseWriter
	status int
}

func (w *statusWriter) Unwrap() http.ResponseWriter { return w.ResponseWriter }
func (w *statusWriter) WriteHeader(code int) {
	if w.status != 0 {
		return
	}
	w.status = code
	w.ResponseWriter.WriteHeader(code)
}
func (w *statusWriter) Write(b []byte) (int, error) {
	if w.status == 0 {
		w.WriteHeader(http.StatusOK)
	}
	return w.ResponseWriter.Write(b)
}

func traced(mux *http.ServeMux, logger *slog.Logger) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		started := time.Now()
		var raw [16]byte
		rand.Read(raw[:])
		id := hex.EncodeToString(raw[:])
		w.Header().Set("X-Request-ID", id)
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-store")
		recorder := &statusWriter{ResponseWriter: w}
		defer func() {
			if recovered := recover(); recovered != nil {
				logger.Error("request panic", "request_id", id)
				if recorder.status != 0 {
					panic(http.ErrAbortHandler)
				}
				failure(recorder, 500, "INTERNAL", "Request failed.")
			}
			if recorder.status == 0 {
				recorder.status = http.StatusOK
			}
			// Patterns are registered templates. Paths, queries, bodies and headers can contain secrets.
			if recorder.status >= 400 || time.Since(started) >= time.Second {
				logger.Warn("request finished", "request_id", id, "route", r.Pattern, "status", recorder.status, "duration_ms", time.Since(started).Milliseconds())
			}
		}()
		mux.ServeHTTP(recorder, r)
	})
}
