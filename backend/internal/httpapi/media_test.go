package httpapi

import (
	"context"
	"strings"
	"testing"
)

type mockCloud struct{}

func (mockCloud) Upload(id string) map[string]any       { return map[string]any{"id": id} }
func (mockCloud) Download(id string) string             { return "https://example.org/" + id }
func (mockCloud) Verify(context.Context, string) error  { return nil }
func (mockCloud) Destroy(context.Context, string) error { return nil }
func TestMedia(t *testing.T) {
	f := setupProduct(t)
	f.call(t, 0, "POST media/presign", `{"purpose":"avatar"}`, 503)
	f.products.Cloud = mockCloud{}
	listing, _ := f.business(t)
	body := `{"purpose":"submission","submission_id":"` + listing + `"}`
	f.call(t, 1, "POST media/presign", body, 404)
	id := idOf(t, f.call(t, 0, "POST media/presign", body, 200))
	confirm := "POST media/" + id + "/confirm"
	f.call(t, 1, confirm, "", 404)
	f.call(t, 0, confirm, "", 200)
	read := "GET media/" + id + "/download"
	f.call(t, 1, read, "", 404)
	if !strings.Contains(f.call(t, 3, "GET villages/"+f.village+"/media", "", 200), id) {
		t.Fatal("queue")
	}
	f.call(t, 3, "POST media/"+id+"/decision", `{"decision":"approve"}`, 200)
	f.call(t, 1, read, "", 200)
	f.call(t, 1, "GET submissions/"+listing+"/media", "", 200)
	f.call(t, 1, "PUT blocks/"+f.users[0], "", 200)
	f.call(t, 1, read, "", 404)
	f.call(t, 0, "DELETE media/"+id, "", 200)
	f.call(t, 0, read, "", 404)
	avatar := idOf(t, f.call(t, 0, "POST media/presign", `{"purpose":"avatar"}`, 200))
	f.call(t, 0, "POST media/"+avatar+"/confirm", "", 200)
	f.call(t, 0, "GET profile/avatar", "", 200)
	f.call(t, 2, "GET media/"+avatar+"/download", "", 404)
}
