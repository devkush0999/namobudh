package httpapi

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"image"
	"image/jpeg"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/devkush0999/namobudh/backend/internal/product"
	"github.com/jackc/pgx/v5/pgxpool"
)

type fixture struct {
	products      *product.Store
	pool          *pgxpool.Pool
	handler       http.Handler
	village       string
	users, tokens [4]string
}

func setupProduct(t *testing.T) *fixture {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("requires dedicated migrated TEST_DATABASE_URL")
	}
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	access := auth.NewAccessTokens(bytes.Repeat([]byte{4}, 32))
	store := &product.Store{Pool: pool}
	f := &fixture{products: store, pool: pool, handler: NewRouter(AuthServices{Sessions: auth.NewSessionService(auth.NewPostgresSessionRepository(pool), access), Product: store}, pool.Ping, slog.Default())}
	err = pool.QueryRow(ctx, "insert into villages(district,name,state,code) values('Test','गाव','MH',gen_random_uuid()::text) returning id").Scan(&f.village)
	if err != nil {
		t.Fatal(err)
	}
	for i := range f.users {
		err = pool.QueryRow(ctx, "insert into auth_users(email,password_hash) values(gen_random_uuid()::text||'@example.org','fixture') returning id").Scan(&f.users[i])
		if err != nil {
			t.Fatal(err)
		}
		var session string
		err = pool.QueryRow(ctx, "insert into auth_sessions(user_id,expires_at) values($1,now()+interval '1 hour') returning id", f.users[i]).Scan(&session)
		if err != nil {
			t.Fatal(err)
		}
		f.tokens[i], err = access.Issue(f.users[i], session, time.Now())
		if err != nil {
			t.Fatal(err)
		}
	}
	f.sql(t, "insert into village_moderators values($1,$2,now()+interval '1 hour')", f.village, f.users[3])
	return f
}

func (f *fixture) sql(t *testing.T, q string, args ...any) {
	t.Helper()
	if _, err := f.pool.Exec(context.Background(), q, args...); err != nil {
		t.Fatal(err)
	}
}

func (f *fixture) request(i int, path, body, key string) *httptest.ResponseRecorder {
	method, url, _ := strings.Cut(path, " ")
	req := httptest.NewRequest(method, "/v1/"+url, strings.NewReader(body))
	if i >= 0 {
		req.Header.Set("Authorization", "Bearer "+f.tokens[i])
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Idempotency-Key", key)
	w := httptest.NewRecorder()
	f.handler.ServeHTTP(w, req)
	return w
}

func (f *fixture) call(t *testing.T, i int, path, body string, status int) string {
	t.Helper()
	w := f.request(i, path, body, fmt.Sprintf("test-%d", time.Now().UnixNano()))
	if w.Code != status {
		t.Fatalf("%s expected %d got %d %s", path, status, w.Code, w.Body)
	}
	return w.Body.String()
}

func idOf(t *testing.T, s string) string {
	t.Helper()
	var v struct{ Data struct{ ID string } }
	if json.Unmarshal([]byte(s), &v) != nil || v.Data.ID == "" {
		t.Fatal(s)
	}
	return v.Data.ID
}

func (f *fixture) join(t *testing.T, i int) {
	t.Helper()
	f.call(t, i, "PUT villages/"+f.village+"/membership", `{"adult":true,"rules_version":1}`, 200)
}

func TestVillageAccess(t *testing.T) {
	f := setupProduct(t)
	path := "PUT villages/" + f.village + "/membership"
	f.call(t, -1, "GET villages", "", 401)
	f.call(t, 0, path, `{"user_id":"other"}`, 400)
	f.call(t, 0, path, `{"adult":false,"rules_version":1}`, 403)
	f.join(t, 0)
	f.join(t, 0)
	f.call(t, 0, "GET villages?q=test", "", 200)
	f.call(t, 0, "PUT blocks/"+f.users[0], "", 422)
	f.call(t, 0, "PUT blocks/"+f.users[1], "", 200)
	if !strings.Contains(f.call(t, 0, "GET blocks", "", 200), f.users[1]) {
		t.Fatal("missing block")
	}
	f.call(t, 0, "DELETE blocks/"+f.users[1], "", 200)
	f.call(t, 0, "DELETE villages/"+f.village+"/membership", "", 200)
}

func (f *fixture) approve(t *testing.T, id string) {
	t.Helper()
	f.call(t, 3, "POST reviews/"+id+"/decision", `{"expected_version":1,"decision":"approve"}`, 200)
}

func TestCircles(t *testing.T) {
	f := setupProduct(t)
	f.join(t, 0)
	f.join(t, 1)
	var c string
	if err := f.pool.QueryRow(context.Background(), "insert into circles(village_id,name,restricted) values($1,'Study',true) returning id", f.village).Scan(&c); err != nil {
		t.Fatal(err)
	}
	f.call(t, 0, "GET villages/"+f.village+"/circles", "", 200)
	for _, i := range []int{0, 1} {
		f.call(t, i, "POST circles/"+c+"/memberships", "", 200)
		f.call(t, 3, "GET circles/"+c+"/requests", "", 200)
		f.call(t, 3, "POST circles/"+c+"/decision", `{"user_id":"`+f.users[i]+`","decision":"approve"}`, 200)
	}
	path := "circles/" + c + "/threads"
	body := `{"kind":"question","body":"शिक्षण"}`
	f.call(t, 2, "POST "+path, body, 404)
	w := f.request(0, "POST "+path, body, "retry-001")
	id := idOf(t, w.Body.String())
	if idOf(t, f.request(0, "POST "+path, body, "retry-001").Body.String()) != id || f.request(0, "POST "+path, strings.Replace(body, "question", "post", 1), "retry-001").Code != 409 {
		t.Fatal("retry")
	}
	if strings.Contains(f.call(t, 1, "GET "+path, "", 200), id) {
		t.Fatal("unapproved")
	}
	f.sql(t, "insert into village_moderators values($1,$2,now()+interval '1 hour')", f.village, f.users[0])
	for _, i := range []int{0, 1} {
		f.call(t, i, "POST reviews/"+id+"/decision", `{"expected_version":1,"decision":"approve"}`, 404)
	}
	f.call(t, 3, "GET villages/"+f.village+"/reviews", "", 200)
	f.approve(t, id)
	f.call(t, 3, "POST reviews/"+id+"/decision", `{"expected_version":1,"decision":"reject"}`, 409)
	replies := "threads/" + id + "/replies"
	f.call(t, 1, "PUT submissions/"+id+"/like", "", 200)
	f.call(t, 1, "DELETE submissions/"+id+"/like", "", 200)
	reply := idOf(t, f.call(t, 1, "POST "+replies, `{"body":"answer"}`, 200))
	f.approve(t, reply)
	if !strings.Contains(f.call(t, 0, "GET "+replies, "", 200), reply) {
		t.Fatal("missing answer")
	}
	f.call(t, 0, "PUT blocks/"+f.users[1], "", 200)
	if strings.Contains(f.call(t, 1, "GET "+path, "", 200), id) {
		t.Fatal("block bypass")
	}
	f.call(t, 0, "GET submissions/me", "", 200)
	f.call(t, 0, "DELETE submissions/"+id, "", 200)
	f.call(t, 0, "DELETE circles/"+c+"/memberships/me", "", 200)
}

func TestEventSeat(t *testing.T) {
	f := setupProduct(t)
	for i := 0; i < 3; i++ {
		f.join(t, i)
	}
	body := fmt.Sprintf(`{"village_id":"%s","title":"Study","description":"Reading","venue":"Hall","entry":"registration","capacity":1,"starts_at":"%s","ends_at":"%s"}`, f.village, time.Now().Add(time.Hour).Format(time.RFC3339), time.Now().Add(2*time.Hour).Format(time.RFC3339))
	id := idOf(t, f.call(t, 0, "POST events", body, 200))
	path := "events/" + id
	f.call(t, 1, "GET "+path, "", 404)
	f.approve(t, id)
	f.call(t, 1, "GET villages/"+f.village+"/events", "", 200)
	f.call(t, 1, "PUT "+path+"/save", "", 200)
	f.call(t, 1, "GET events/me", "", 200)
	results := make(chan int, 2)
	for _, i := range []int{1, 2} {
		go func() { results <- f.request(i, "PUT "+path+"/rsvp/me", "", "").Code }()
	}
	a, b := <-results, <-results
	if a+b != 609 || a*b != 200*409 {
		t.Fatalf("last seat %d %d", a, b)
	}
	if !strings.Contains(f.call(t, 0, "GET "+path, "", 200), `"participant_count":1`) {
		t.Fatal("capacity")
	}
	f.call(t, 0, "DELETE submissions/"+id, "", 200)
	if !strings.Contains(f.call(t, 1, "GET "+path, "", 200), "cancelled") {
		t.Fatal("missing cancellation")
	}
	f.call(t, 1, "PUT "+path+"/rsvp/me", "", 404)
	f.call(t, 1, "DELETE "+path+"/rsvp/me", "", 200)
	f.call(t, 1, "DELETE "+path+"/save", "", 200)
}

func (f *fixture) business(t *testing.T) (string, string) {
	t.Helper()
	f.join(t, 0)
	id := idOf(t, f.call(t, 0, "POST listings", `{"village_id":"`+f.village+`","name":"Shop","profession":"Tailor","aliases":"शिंपी","description":"Repairs"}`, 200))
	f.approve(t, id)
	path := "POST listings/" + id + "/services"
	body := `{"title":"Alterations","description":"Sleeves","min_paise":10,"max_paise":20}`
	f.call(t, 1, path, body, 404)
	f.call(t, 0, path, strings.Replace(body, "20", "5", 1), 422)
	svc := idOf(t, f.call(t, 0, path, body, 200))
	f.approve(t, svc)
	return id, svc
}

func TestDirectory(t *testing.T) {
	f := setupProduct(t)
	id, svc := f.business(t)
	path := "GET services?village_id=" + f.village + "&q=शिंपी"
	if !strings.Contains(f.call(t, 1, path, "", 200), svc) {
		t.Fatal("search")
	}
	f.call(t, 1, "GET listings?village_id="+f.village, "", 200)
	f.call(t, 1, "GET listings/"+id, "", 200)
	f.call(t, 0, "PATCH listings/"+id+"/availability", `{"paused":true,"expected_version":2}`, 200)
	if strings.Contains(f.call(t, 1, path, "", 200), svc) {
		t.Fatal("paused service visible")
	}
}

func TestEnquiries(t *testing.T) {
	f := setupProduct(t)
	_, svc := f.business(t)
	f.join(t, 1)
	path := "POST services/" + svc + "/enquiries"
	body := fmt.Sprintf(`{"village_id":"%s","requested_date":"%s","requirement":"Repair","service_version":2}`, f.village, time.Now().Add(24*time.Hour).Format("2006-01-02"))
	f.call(t, 0, path, body, 404)
	f.call(t, 1, path, strings.Replace(body, "version\":2", "version\":1", 1), 409)
	id := idOf(t, f.call(t, 1, path, body, 200))
	f.call(t, 1, path, body, 409)
	base := "enquiries/" + id
	f.call(t, 2, "GET "+base, "", 404)
	f.call(t, 0, "GET enquiries", "", 200)
	f.call(t, 0, "POST "+base+"/decision", `{"decision":"accepted","expected_version":1}`, 200)
	quote := fmt.Sprintf(`{"expected_version":2,"scope":"repair","min_paise":30,"max_paise":60,"valid_until":"%s"}`, time.Now().Add(time.Hour).Format(time.RFC3339))
	f.call(t, 1, "POST "+base+"/estimates", quote, 404)
	f.call(t, 0, "POST "+base+"/estimates", quote, 200)
	grant := "PUT " + base + "/contact/me"
	read := "GET " + base + "/contact"
	email := `{"channel":"email"}`
	f.call(t, 0, grant, email, 200)
	f.call(t, 0, read, "", 404)
	f.call(t, 1, grant, email, 200)
	f.call(t, 0, read, "", 200)
	f.call(t, 2, read, "", 404)
	f.call(t, 1, "DELETE "+base+"/contact/me", "", 200)
	f.call(t, 0, read, "", 404)
	f.call(t, 1, grant, email, 200)
	f.call(t, 1, "POST "+base+"/close", `{"expected_version":3,"decision":"helped"}`, 200)
	f.call(t, 0, read, "", 404)
	id = idOf(t, f.call(t, 1, path, body, 200))
	base = "enquiries/" + id
	f.call(t, 0, "POST "+base+"/decision", `{"decision":"accepted","expected_version":1}`, 200)
	for _, i := range []int{0, 1} {
		f.call(t, i, "PUT "+base+"/contact/me", email, 200)
	}
	f.call(t, 1, "PUT blocks/"+f.users[0], "", 200)
	f.call(t, 1, "DELETE blocks/"+f.users[0], "", 200)
	f.call(t, 0, "GET "+base+"/contact", "", 404)
}

func TestReports(t *testing.T) {
	f := setupProduct(t)
	id, _ := f.business(t)
	report := idOf(t, f.call(t, 1, "POST reports", `{"submission_id":"`+id+`","reason":"private reason"}`, 200))
	f.call(t, 1, "GET reports/me", "", 200)
	path := "GET villages/" + f.village + "/reports"
	if strings.Contains(f.call(t, 2, path, "", 200), "private reason") || !strings.Contains(f.call(t, 3, path, "", 200), "private reason") {
		t.Fatal("report boundary")
	}
	path = "POST reports/" + report + "/decision"
	body := `{"decision":"remove","expected_version":2}`
	f.call(t, 0, path, body, 404)
	f.call(t, 3, path, body, 200)
	f.call(t, 1, "GET listings/"+id, "", 404)
	var out struct{ Data []struct{ ID string } }
	if json.Unmarshal([]byte(f.call(t, 1, "GET notifications", "", 200)), &out) != nil || len(out.Data) != 1 {
		t.Fatal("missing notice")
	}
	path = "PUT notifications/" + out.Data[0].ID + "/read"
	f.call(t, 0, path, "", 404)
	f.call(t, 1, path, "", 200)
	f.call(t, 1, "PUT notifications/read", "", 200)
}

func TestContent(t *testing.T) {
	f := setupProduct(t)
	f.sql(t, "insert into content_editors select id,now()+interval '1 day' from auth_users where id in ($1,$2)", f.users[0], f.users[1])
	body := fmt.Sprintf(`{"kind":"lesson","locale":"mr","title":"शिक्षण","body":"test lesson","original_language":"mr","source":"https://example.org","licence":"fixture","review_due":"%s"}`, time.Now().Add(time.Hour).Format(time.RFC3339))
	f.call(t, 2, "POST editorial", body, 404)
	id := idOf(t, f.call(t, 0, "POST editorial", body, 200))
	f.call(t, 1, "GET editorial", "", 200)
	path := "POST editorial/" + id + "/publish"
	rev := `{"expected_version":1}`
	f.call(t, 0, path, rev, 404)
	f.call(t, -1, "GET content/"+id, "", 404)
	f.call(t, 1, path, rev, 200)
	f.call(t, -1, "GET content?locale=mr&kind=lesson", "", 200)
	w := f.request(-1, "GET content/"+id, "", "")
	if !strings.Contains(w.Body.String(), "test lesson") {
		t.Fatal(w.Body)
	}
	req := httptest.NewRequest("GET", "/v1/content/"+id, nil)
	req.Header.Set("If-None-Match", w.Header().Get("ETag"))
	cached := httptest.NewRecorder()
	f.handler.ServeHTTP(cached, req)
	if cached.Code != 304 {
		t.Fatal(cached.Code)
	}
	f.call(t, 1, "POST editorial/"+id+"/withdraw", rev, 200)
	if strings.Contains(f.call(t, -1, "GET content/"+id, "", 200), "test lesson") {
		t.Fatal("withdrawn text")
	}
}

func (f *fixture) centre(t *testing.T, scope string) (string, string) {
	t.Helper()
	f.join(t, 0)
	id := idOf(t, f.call(t, 0, "POST villages/"+f.village+"/centres", `{"name":"Vihara","locality":"Test"}`, 200))
	f.call(t, 3, "GET villages/"+f.village+"/suggestions", "", 200)
	f.call(t, 3, "POST centres/"+id+"/decision", `{"decision":"approved"}`, 200)
	claim := idOf(t, f.call(t, 0, "POST centres/"+id+"/claims", fmt.Sprintf(`{"scope":"%s","proof":"fixture","expires_at":"%s"}`, scope, time.Now().Add(time.Hour).Format(time.RFC3339)), 200))
	path := "POST claims/" + claim + "/decision"
	f.call(t, 3, path, `{"decision":"approved"}`, 422)
	body := `{"decision":"approved","evidence_checked":true,"venue_checked":true,"scope_checked":true,"expiry_checked":true}`
	f.call(t, 0, path, body, 404)
	f.call(t, 3, path, body, 200)
	return id, claim
}

func TestCentres(t *testing.T) {
	f := setupProduct(t)
	id, claim := f.centre(t, "venue")
	f.call(t, 1, "GET villages/"+f.village+"/centres", "", 200)
	f.call(t, 1, "PUT centres/"+id+"/follow", `{"alerts":"changes"}`, 200)
	f.call(t, 1, "GET following", "", 200)
	f.call(t, 1, "DELETE centres/"+id+"/follow", "", 200)
	f.call(t, 3, "GET villages/"+f.village+"/claims", "", 200)
	f.call(t, 3, "GET villages/"+f.village+"/audit", "", 200)
	if !strings.Contains(f.call(t, 0, "GET centres/"+id, "", 200), `"can_verify":true`) {
		t.Fatal("missing grant")
	}
	f.call(t, 3, "POST claims/"+claim+"/decision", `{"decision":"suspended"}`, 200)
	if strings.Contains(f.call(t, 0, "GET centres/"+id, "", 200), `"can_verify":true`) {
		t.Fatal("stale grant")
	}
}

func TestFamily(t *testing.T) {
	f := setupProduct(t)
	c, _ := f.centre(t, "venue")
	f.join(t, 1)
	body := fmt.Sprintf(`{"title":"Private event","audience":"private","reference":"private booking","starts_at":"%s"}`, time.Now().Add(time.Hour).Format(time.RFC3339))
	id := idOf(t, f.call(t, 1, "POST centres/"+c+"/family", body, 200))
	f.call(t, 0, "GET centres/"+c+"/venue-checks", "", 200)
	base := "family/" + id
	f.call(t, 0, "POST "+base+"/verify", `{"decision":"approved","expected_version":1}`, 200)
	var result struct{ Data struct{ Token string } }
	if json.Unmarshal([]byte(f.call(t, 1, "PUT "+base+"/link", `{"expected_version":2}`, 200)), &result) != nil || len(result.Data.Token) != 64 {
		t.Fatal("token")
	}
	path := "POST family/request"
	token := `{"token":"` + result.Data.Token + `"}`
	f.call(t, -1, path, token, 401)
	f.call(t, 2, path, token, 200)
	if strings.Contains(f.call(t, 2, "GET family", "", 200), id) {
		t.Fatal("guest leak")
	}
	f.call(t, 1, "GET "+base+"/guests", "", 200)
	guest := "POST " + base + "/guests"
	f.call(t, 1, guest, `{"user_id":"`+f.users[2]+`","decision":"approved"}`, 200)
	f.call(t, 1, "DELETE "+base+"/link", "", 200)
	f.call(t, 3, path, token, 404)
	if !strings.Contains(f.call(t, 2, "GET family", "", 200), id) {
		t.Fatal("approval lost")
	}
	f.call(t, 1, guest, `{"user_id":"`+f.users[2]+`","decision":"revoked"}`, 200)
	if strings.Contains(f.call(t, 2, "GET family", "", 200), id) {
		t.Fatal("guest revocation")
	}
	f.call(t, 1, "DELETE "+base, "", 200)
}

func TestChanges(t *testing.T) {
	f := setupProduct(t)
	c, claim := f.centre(t, "publish")
	f.call(t, 1, "PUT centres/"+c+"/follow", `{"alerts":"changes"}`, 200)
	date := func(n int) string { return time.Now().Add(time.Duration(n) * time.Hour).Format(time.RFC3339) }
	body := fmt.Sprintf(`{"centre_id":"%s","language":"mr","organiser":"Committee","village_id":"%s","title":"Study","description":"Reading","venue":"Hall","entry":"open","starts_at":"%s","ends_at":"%s"}`, c, f.village, date(1), date(2))
	id := idOf(t, f.call(t, 0, "POST events", body, 200))
	f.approve(t, id)
	path := "POST submissions/" + id + "/changes"
	change := fmt.Sprintf(`{"expected_version":2,"body":"New timing","starts_at":"%s","ends_at":"%s"}`, date(3), date(4))
	proposal := idOf(t, f.call(t, 0, path, change, 200))
	f.call(t, 3, "GET villages/"+f.village+"/changes", "", 200)
	f.call(t, 3, "POST changes/"+proposal+"/decision", `{"decision":"approve","expected_version":2}`, 200)
	f.call(t, 0, path, change, 409)
	if !strings.Contains(f.call(t, 1, "GET centres/"+c+"/events", "", 200), "New timing") || !strings.Contains(f.call(t, 1, "GET notifications", "", 200), "event_changed") {
		t.Fatal("correction")
	}
	f.call(t, 3, "POST claims/"+claim+"/decision", `{"decision":"suspended"}`, 200)
	f.call(t, 0, path, change, 404)
}

func TestOperations(t *testing.T) {
	f := setupProduct(t)
	f.sql(t, "insert into platform_staff values($1,'support',now()+interval '1 hour'),($2,'access',now()+interval '1 hour')", f.users[1], f.users[2])
	f.call(t, 0, "GET notifications/settings", "", 200)
	f.call(t, 0, "PUT notifications/settings", `{"mute":true,"weekly":false}`, 200)
	id := idOf(t, f.call(t, 0, "POST support", `{"body":"private question"}`, 200))
	if strings.Contains(f.call(t, 2, "GET staff/support", "", 200), id) {
		t.Fatal("role leak")
	}
	f.call(t, 1, "POST support/"+id+"/answer", `{"body":"response"}`, 200)
	if !strings.Contains(f.call(t, 0, "GET support", "", 200), id) || strings.Contains(f.call(t, 0, "GET notifications", "", 200), id) {
		t.Fatal("support or mute")
	}
	path := "villages/" + f.village
	body := fmt.Sprintf(`{"user_id":"%s","expires_at":"%s"}`, f.users[0], time.Now().Add(time.Hour).Format(time.RFC3339))
	f.call(t, 1, "POST "+path+"/moderators", body, 403)
	f.call(t, 2, "POST "+path+"/moderators", body, 200)
	f.call(t, 2, "GET "+path+"/moderators", "", 200)
	f.call(t, 0, "GET "+path+"/overview", "", 200)
	f.call(t, 0, "POST "+path+"/circles", `{"name":"New circle"}`, 200)
	f.call(t, 2, "POST "+path+"/moderators", `{"user_id":"`+f.users[0]+`","revoke":true}`, 200)
	f.call(t, 0, "GET "+path+"/overview", "", 404)
}

func TestPhotos(t *testing.T) {
	f := setupProduct(t)
	id, _ := f.business(t)
	path := "listings/" + id + "/photos"
	f.call(t, 0, "POST "+path, `{"jpeg_base64":"YWJj"}`, 422)
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, image.NewGray(image.Rect(0, 0, 10, 10)), nil); err != nil {
		t.Fatal(err)
	}
	body, _ := json.Marshal(product.Photo{JPEG: buf.Bytes()})
	f.call(t, 1, "POST "+path, string(body), 404)
	photo := idOf(t, f.call(t, 0, "POST "+path, string(body), 200))
	f.call(t, 1, "GET photos/"+photo, "", 404)
	f.call(t, 3, "GET villages/"+f.village+"/photos", "", 200)
	f.call(t, 3, "POST photos/"+photo+"/decision", `{"decision":"approve"}`, 200)
	f.call(t, 1, "GET "+path, "", 200)
	f.call(t, 1, "GET photos/"+photo, "", 200)
	f.call(t, 0, "DELETE photos/"+photo, "", 200)
	f.call(t, 1, "GET photos/"+photo, "", 404)
}

func TestMaintenance(t *testing.T) {
	f := setupProduct(t)
	f.call(t, 0, "PUT notifications/settings", `{"mute":false,"weekly":true}`, 200)
	f.sql(t, `insert into notifications(recipient,kind,resource_id,version,created_at) values($1,'example',$1,1,now()-interval '7 days')`, f.users[0])
	s := product.Store{Pool: f.pool}
	for i := 0; i < 2; i++ {
		if err := s.Maintain(context.Background()); err != nil {
			t.Fatal(err)
		}
	}
	if strings.Count(f.call(t, 0, "GET notifications", "", 200), `"weekly"`) != 1 {
		t.Fatal("weekly deduplication")
	}
	f.sql(t, `update product_limits set writes=60,bucket=date_trunc('minute',now()) where actor=$1`, f.users[0])
	f.call(t, 0, "POST support", `{"body":"limit"}`, 429)
}

func TestConcurrentCommands(t *testing.T) {
	f := setupProduct(t)
	_, svc := f.business(t)
	f.join(t, 1)
	path := "POST services/" + svc + "/enquiries"
	body := fmt.Sprintf(`{"village_id":"%s","requested_date":"%s","requirement":"Repair","service_version":2}`, f.village, time.Now().Add(24*time.Hour).Format("2006-01-02"))
	responses := make(chan *httptest.ResponseRecorder, 8)
	for i := 0; i < 8; i++ {
		go func() { responses <- f.request(1, path, body, "parallel-key") }()
	}
	var id string
	for i := 0; i < 8; i++ {
		w := <-responses
		if w.Code != 200 {
			t.Fatal(w.Code, w.Body)
		}
		got := idOf(t, w.Body.String())
		if id != "" && id != got {
			t.Fatal("multiple acknowledgements")
		}
		id = got
	}
	var count int
	if err := f.pool.QueryRow(context.Background(), "select count(*) from enquiries where service_id=$1", svc).Scan(&count); err != nil || count != 1 {
		t.Fatal(count, err)
	}
	base := "POST enquiries/" + id
	go func() {
		responses <- f.request(0, base+"/decision", `{"expected_version":1,"decision":"accepted"}`, "provider-01")
	}()
	go func() {
		responses <- f.request(1, base+"/close", `{"expected_version":1,"decision":"withdrawn"}`, "withdraw-01")
	}()
	success := 0
	for i := 0; i < 2; i++ {
		switch w := <-responses; w.Code {
		case 200:
			success++
		case 409, 404:
		default:
			t.Fatal(w.Code, w.Body)
		}
	}
	if success != 1 {
		t.Fatal("conflicting changes both committed")
	}
}

func TestScopedReview(t *testing.T) {
	f := setupProduct(t)
	other := setupProduct(t)
	f.join(t, 0)
	id := idOf(t, f.call(t, 0, "POST listings", `{"village_id":"`+f.village+`","name":"Shop","profession":"Tailor","description":"Repairs"}`, 200))
	path := "POST reviews/" + id + "/decision"
	body := `{"decision":"approve","expected_version":1}`
	other.call(t, 3, path, body, 404)
	f.sql(t, "update village_moderators set expires_at=now() where village_id=$1", f.village)
	f.call(t, 3, path, body, 404)
}

func TestProductSessionRevocation(t *testing.T) {
	f := setupProduct(t)
	f.call(t, 0, "GET notifications", "", 200)
	f.call(t, 0, "POST auth/logout", "", 204)
	f.call(t, 0, "GET notifications", "", 401)
	f.call(t, 0, "POST support", `{"body":"denied"}`, 401)
}

func TestCalendarAndVisibility(t *testing.T) {
	f := setupProduct(t)
	c, _ := f.centre(t, "venue")
	f.join(t, 1)
	date := time.Now().AddDate(0, 1, 0).In(time.FixedZone("IST", 19800))
	body := fmt.Sprintf(`{"title":"Family","audience":"unlisted","reference":"private booking","starts_at":"%s"}`, date.Format(time.RFC3339))
	path := "POST centres/" + c + "/family"
	f.call(t, 1, path, body, 422)
	id := idOf(t, f.call(t, 1, path, strings.Replace(body, "{", `{"accept_forwarding":true,`, 1), 200))
	base := "family/" + id
	f.call(t, 0, "POST "+base+"/verify", `{"decision":"approved","expected_version":1}`, 200)
	var result struct{ Data struct{ Token string } }
	if json.Unmarshal([]byte(f.call(t, 1, "PUT "+base+"/link", `{"expected_version":2}`, 200)), &result) != nil {
		t.Fatal("token")
	}
	token := `{"token":"` + result.Data.Token + `"}`
	if strings.Contains(f.call(t, 2, "PUT family/open", token, 200), "private booking") {
		t.Fatal("booking leaked")
	}
	f.call(t, 2, "POST family/request", token, 404)
	f.call(t, 1, "DELETE "+base+"/link", "", 200)
	f.call(t, 2, "PUT family/open", token, 404)
	body = fmt.Sprintf(`{"village_id":"%s","title":"Public","description":"Reading","venue":"Hall","entry":"open","starts_at":"%s","ends_at":"%s"}`, f.village, date.Format(time.RFC3339), date.Add(time.Hour).Format(time.RFC3339))
	public := idOf(t, f.call(t, 1, "POST events", body, 200))
	f.approve(t, public)
	calendar := "GET villages/" + f.village + "/calendar?month=" + date.Format("2006-01") + "&entry=open"
	page := f.call(t, 2, calendar, "", 200)
	if !strings.Contains(page, public) || strings.Contains(page, "Family") {
		t.Fatal("calendar visibility")
	}
	if strings.Contains(f.call(t, 2, calendar+"&after="+public, "", 200), public) {
		t.Fatal("duplicate calendar page")
	}
}

func TestOfflineQuiz(t *testing.T) {
	f := setupProduct(t)
	f.sql(t, "insert into content_editors select id,now()+interval '1 day' from auth_users where id in ($1,$2)", f.users[0], f.users[1])
	body := fmt.Sprintf(`{"kind":"quiz","locale":"en","title":"Practice","body":"Choose","original_language":"en","source":"https://example.org","licence":"fixture","review_due":"%s","questions":[{"id":"q1","prompt":"Which action?","options":["Verify","Guess"],"correct_index":0,"explanation":"Check sources."}]}`, time.Now().Add(time.Hour).Format(time.RFC3339))
	f.call(t, 0, "POST editorial", strings.Replace(body, "Guess", "verify", 1), 422)
	f.call(t, 0, "POST editorial", strings.Replace(body, "index\":0", "index\":3", 1), 422)
	id := idOf(t, f.call(t, 0, "POST editorial", body, 200))
	rev := `{"expected_version":1}`
	f.call(t, 1, "POST editorial/"+id+"/publish", rev, 200)
	if !strings.Contains(f.call(t, -1, "GET content/"+id, "", 200), "correct_index") {
		t.Fatal("missing quiz")
	}
	f.call(t, 1, "POST editorial/"+id+"/discard", rev, 404)
	body = strings.Replace(body, "{", `{"id":"`+id+`","expected_version":1,`, 1)
	f.call(t, 0, "POST editorial", body, 200)
	f.call(t, 1, "POST editorial/"+id+"/discard", `{"expected_version":2}`, 200)
	f.call(t, -1, "GET content/"+id, "", 200)
}
