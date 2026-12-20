package httpapi

import (
	"context"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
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
