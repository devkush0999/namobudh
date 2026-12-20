package sms

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"testing"
)

type transportFunc func(*http.Request) (*http.Response, error)

func (f transportFunc) RoundTrip(req *http.Request) (*http.Response, error) { return f(req) }

func TestMSG91Sender(t *testing.T) {
	sender := NewMSG91Sender("mock-key", "mock-template", "OTP")
	status := http.StatusOK
	reply := `{"type":"success","message":"request-id"}`
	sender.client.Transport = transportFunc(func(req *http.Request) (*http.Response, error) {
		if req.URL.String() != "https://control.msg91.com/api/v5/flow" || req.Method != http.MethodPost || req.Header.Get("authkey") != "mock-key" {
			t.Fatal("incorrect MSG91 endpoint or auth")
		}
		var body struct {
			TemplateID string              `json:"template_id"`
			Recipients []map[string]string `json:"recipients"`
		}
		if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
			t.Fatal(err)
		}
		if body.TemplateID != "mock-template" || len(body.Recipients) != 1 || body.Recipients[0]["mobiles"] != "919000000000" || body.Recipients[0]["OTP"] != "012345" {
			t.Fatal("incorrect template payload")
		}
		return &http.Response{StatusCode: status, Body: io.NopCloser(strings.NewReader(reply)), Header: make(http.Header)}, nil
	})
	if err := sender.SendOTP(context.Background(), "+919000000000", "012345"); err != nil {
		t.Fatal(err)
	}
	reply = `{"type":"error","message":"rejected"}`
	if err := sender.SendOTP(context.Background(), "+919000000000", "012345"); err == nil {
		t.Fatal("HTTP 200 provider error treated as success")
	}
	status = http.StatusTooManyRequests
	if err := sender.SendOTP(context.Background(), "+919000000000", "012345"); err == nil {
		t.Fatal("HTTP rejection treated as success")
	}
}
