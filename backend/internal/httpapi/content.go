package httpapi

import (
	"context"
	"crypto/sha256"
	"fmt"
	"github.com/devkush0999/namobudh/backend/internal/product"
	"net/http"
	"time"
)

func (a productAPI) content(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()
	out, err := a.services.Product.ReadContent(ctx, r.PathValue("id"), q.Get("locale"), q.Get("kind"), q.Get("after"))
	switch err {
	case product.Invalid:
		failure(w, 422, "INVALID_INPUT", "Check locale and IDs.")
		return
	case product.Hidden:
		failure(w, 404, "UNAVAILABLE", "Content unavailable.")
		return
	case nil:
	default:
		failure(w, 500, "INTERNAL", "Content unavailable.")
		return
	}
	tag := fmt.Sprintf(`W/"%x"`, sha256.Sum256(out))
	w.Header().Set("ETag", tag)
	w.Header().Set("Cache-Control", "public, no-cache, must-revalidate")
	if r.Header.Get("If-None-Match") == tag {
		w.WriteHeader(304)
		return
	}
	jsonResponse(w, 200, map[string]any{"data": out})
}
