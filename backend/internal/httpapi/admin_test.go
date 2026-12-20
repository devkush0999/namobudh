package httpapi

import (
	"context"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/devkush0999/namobudh/backend/internal/product"
)

func (f *fixture) owner(t *testing.T) {
	f.sql(t, "insert into platform_staff values($1,'owner',now()+interval '1 hour')", f.users[0])
}
func TestAdminRoles(t *testing.T) {
	f := setupProduct(t)
	f.owner(t)
	f.call(t, -1, "GET admin/me", "", 401)
	f.call(t, 1, "GET admin/me", "", 403)
	f.call(t, 0, "GET admin/me", "", 200)
	f.call(t, 0, "GET admin/dashboard", "", 200)
	f.call(t, 0, "GET admin/staff", "", 200)
	path := "POST admin/staff/" + f.users[1] + "/roles"
	body := fmt.Sprintf(`{"role":"trust","reason":"approved ticket","expires_at":"%s"}`, time.Now().Add(time.Hour).Format(time.RFC3339))
	f.call(t, 0, path, strings.Replace(body, "trust", "owner", 1), 422)
	f.call(t, 0, path, strings.Replace(body, "approved ticket", "", 1), 422)
	f.call(t, 1, "GET admin/users", "", 403)
	f.call(t, 0, path, body, 200)
	f.call(t, 1, "GET admin/dashboard", "", 403)
	f.call(t, 1, "GET admin/users", "", 200)
	f.call(t, 1, path, body, 403)
	f.call(t, 0, path, `{"role":"trust","revoke":true,"reason":"end shift"}`, 200)
	f.call(t, 1, "GET admin/users", "", 403)
	f.sql(t, "update auth_sessions set created_at=now()-interval '16 minutes' where user_id=$1", f.users[0])
	f.call(t, 0, path, body, 403)
	f.sql(t, "update platform_staff set expires_at=now() where user_id=$1", f.users[0])
	f.call(t, 0, "GET admin/me", "", 403)
}
func TestAdminSuspension(t *testing.T) {
	f := setupProduct(t)
	f.owner(t)
	path := "POST admin/users/" + f.users[1] + "/actions"
	read := "GET admin/users/" + f.users[1]
	body := `{"action":"suspend","expected_version":1,"reason":"review case 12"}`
	if strings.Contains(f.call(t, 0, read, "", 200), "@example.org") {
		t.Fatal("email leak")
	}
	for _, i := range []int{0, 3} {
		f.call(t, 0, "POST admin/users/"+f.users[i]+"/actions", body, 403)
	}
	f.call(t, 0, path, body, 200)
	f.call(t, 1, "GET villages", "", 401)
	repo := auth.NewPostgresLoginRepository(f.pool)
	_, err := repo.CreateLoginSession(context.Background(), auth.LoginCredential{UserID: f.users[1], PasswordHash: "fixture"}, [32]byte{})
	if err != auth.ErrInvalidCredentials {
		t.Fatal(err)
	}
	f.call(t, 0, path, body, 409)
	f.call(t, 0, path, `{"action":"restore","expected_version":2,"reason":"appeal accepted"}`, 200)
	f.call(t, 1, "GET villages", "", 401)
	f.call(t, 0, path, `{"action":"logout_all","expected_version":3,"reason":"lost device"}`, 200)
	if !strings.Contains(f.call(t, 0, "GET admin/audit?q="+f.users[1], "", 200), "user.restore") {
		t.Fatal("missing audit")
	}
}

func TestAdminVillage(t *testing.T) {
	f := setupProduct(t)
	f.owner(t)
	body := `{"name":"गाव","district":"Test","state":"MH","code":"` + f.village + `","reason":"Verified record"}`
	id := idOf(t, f.call(t, 0, "POST admin/villages", body, 200))
	f.call(t, 0, "POST admin/villages", body, 409)
	edited := strings.Replace(body, "{", `{"expected_version":1,`, 1)
	f.call(t, 0, "POST admin/villages/"+id, edited, 200)
	f.call(t, 0, "POST admin/villages/"+id, edited, 409)
	if !strings.Contains(f.call(t, 0, "GET admin/villages?q="+f.village, "", 200), id) {
		t.Fatal("village missing")
	}
}
func TestAdminIntervention(t *testing.T) {
	f := setupProduct(t)
	id, _ := f.business(t)
	f.sql(t, "insert into platform_staff values($1,'trust',now()+interval '1 hour')", f.users[1])
	f.call(t, 2, "POST reports", `{"submission_id":"`+id+`","reason":"private details"}`, 200)
	if strings.Contains(f.call(t, 1, "GET admin/reports?village_id="+f.village, "", 200), "private details") {
		t.Fatal("reason leak")
	}
	f.call(t, 1, "GET admin/submissions?q=published&village_id="+f.village, "", 200)
	f.call(t, 1, "POST admin/submissions/"+id+"/actions", `{"action":"remove","expected_version":2,"reason":"Verified incident"}`, 200)
	f.call(t, 2, "GET listings/"+id, "", 404)
}
func TestAdminSwitch(t *testing.T) {
	f := setupProduct(t)
	f.owner(t)
	f.call(t, 0, "GET admin/switches", "", 200)
	var v int
	if err := f.pool.QueryRow(context.Background(), "select version from product_switches where action='posting'").Scan(&v); err != nil {
		t.Fatal(err)
	}
	body := fmt.Sprintf(`{"action":"posting","expected_version":%d,"enabled":false,"reason":"maintenance"}`, v)
	path := "POST admin/switches"
	f.call(t, 0, path, body, 200)
	t.Cleanup(func() { f.sql(t, "update product_switches set enabled=true where action='posting'") })
	f.call(t, 0, path, body, 409)
	f.call(t, 1, "POST listings", `{}`, 403)
	f.call(t, 0, path, fmt.Sprintf(`{"action":"posting","expected_version":%d,"enabled":true,"reason":"recovered"}`, v+1), 200)
}
func TestAccountDeletion(t *testing.T) {
	f := setupProduct(t)
	listing, _ := f.business(t)
	f.sql(t, "insert into platform_staff values($1,'trust',now()+interval '1 hour')", f.users[2])
	f.call(t, 0, "GET account/sessions", "", 200)
	f.call(t, 0, "DELETE account/sessions/others", "", 200)
	path := "POST account/deletion"
	first := idOf(t, f.call(t, 0, path, `{"confirm":true}`, 200))
	f.call(t, 1, "DELETE account/deletion/"+first, "", 404)
	f.call(t, 0, "DELETE account/deletion/"+first, "", 200)
	complete := func(id string) string { return "POST admin/deletions/" + id + "/complete" }
	body := `{"user_id":"` + f.users[0] + `","reason":"Verified withdrawal request"}`
	f.call(t, 2, complete(first), body, 404)
	second := idOf(t, f.call(t, 0, path, `{"confirm":true}`, 200))
	f.call(t, 0, "GET account/deletion", "", 200)
	f.call(t, 2, "GET admin/deletions", "", 200)
	f.call(t, 1, complete(second), body, 403)
	f.call(t, 2, complete(second), body, 200)
	f.call(t, 0, "GET villages", "", 401)
	f.call(t, 1, "GET listings/"+listing, "", 404)
	var erased bool
	if err := f.pool.QueryRow(context.Background(), "select deleted_at is not null and email is null and password_hash is null from auth_users where id=$1", f.users[0]).Scan(&erased); err != nil || !erased {
		t.Fatal(err)
	}
}

func TestPushQueue(t *testing.T) {
	f := setupProduct(t)
	f.owner(t)
	f.sql(t, "update product_switches set enabled=true where action='push'")
	t.Cleanup(func() { f.sql(t, "update product_switches set enabled=false where action='push'") })
	device := idOf(t, f.call(t, 1, "PUT notifications/devices", `{"token":"ExpoPushToken[`+f.village+`]"}`, 200))
	rotated := "ExpoPushToken[new-" + f.village + "]"
	renewal := `{"token":"` + rotated + `","existing_id":"` + device + `"}`
	f.call(t, 2, "PUT notifications/devices", renewal, 404)
	if idOf(t, f.call(t, 1, "PUT notifications/devices", renewal, 200)) != device {
		t.Fatal("push device changed on token rotation")
	}
	f.sql(t, "insert into notifications(recipient,actor,kind,resource_id,version) values($1,$2,'test',$2,1)", f.users[1], f.users[2])
	store := product.Store{Pool: f.pool}
	n := 0
	send := func(ctx context.Context, token string) error {
		if token != rotated {
			t.Error("stale device token")
		}
		n++
		return nil
	}
	f.call(t, 1, "PUT notifications/settings", `{"mute":true,"weekly":false}`, 200)
	if _, err := store.DeliverOne(context.Background(), send); err != nil || n != 0 {
		t.Fatal(err, n)
	}
	f.call(t, 1, "PUT notifications/settings", `{"mute":false,"weekly":false}`, 200)
	for i := 0; i < 2; i++ {
		if _, err := store.DeliverOne(context.Background(), send); err != nil {
			t.Fatal(err)
		}
	}
	if n != 1 {
		t.Fatal("duplicate push")
	}
	f.call(t, 0, "GET admin/push", "", 200)
	f.call(t, 1, "DELETE notifications/devices/"+device, "", 200)
	f.call(t, 1, "PUT notifications/devices", renewal, 404)
}
