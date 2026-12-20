package cloudinary

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func TestCloudinary(t *testing.T) {
	c, err := New("example", "123", "fixture-secret")
	if err != nil {
		t.Fatal(err)
	}
	raw, _ := json.Marshal(c.Upload("fixture"))
	if strings.Contains(string(raw), "fixture-secret") || !strings.Contains(string(raw), "authenticated") {
		t.Fatal("upload fields")
	}
	u, err := url.Parse(c.Download("fixture"))
	if err != nil || len(u.Query().Get("signature")) != 64 || u.Query().Get("expires_at") == "" {
		t.Fatal("delivery signature")
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == "POST" {
			if r.FormValue("public_id") != "nb_fixture" || r.FormValue("signature") == "" {
				t.Error("destroy")
			}
			w.Write([]byte(`{"result":"ok"}`))
			return
		}
		if _, pass, ok := r.BasicAuth(); !ok || pass != "fixture-secret" {
			t.Error("provider auth")
		}
		w.Write([]byte(`{"public_id":"nb_fixture","type":"authenticated","format":"jpg","bytes":400,"width":900,"height":800}`))
	}))
	defer server.Close()
	c.base = server.URL
	if c.Verify(context.Background(), "fixture") != nil || c.Verify(context.Background(), "wrong") != ErrInvalid || c.Destroy(context.Background(), "fixture") != nil {
		t.Fatal("asset check")
	}
}
