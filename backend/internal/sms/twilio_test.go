package sms

import (
	"context"
	"io"
	"net/http"
	"strings"
	"testing"
)

type transportFunc func(*http.Request) (*http.Response, error)

func (f transportFunc) RoundTrip(req *http.Request) (*http.Response, error) { return f(req) }

func TestTwilioSender(t *testing.T) {
	sender := NewTwilioSender("ACtest", "test-token", "MGtest")
	status := http.StatusCreated
	sender.client.Transport = transportFunc(func(req *http.Request) (*http.Response, error) {
		if req.URL.String() != "https://api.twilio.com/2010-04-01/Accounts/ACtest/Messages.json" || req.Method != http.MethodPost {
			t.Fatal("incorrect SMS endpoint")
		}
		user, password, ok := req.BasicAuth()
		if !ok || user != "ACtest" || password != "test-token" {
			t.Fatal("SMS auth missing")
		}
		if err := req.ParseForm(); err != nil {
			t.Fatal(err)
		}
		if req.Form.Get("To") != "+919000000000" || req.Form.Get("MessagingServiceSid") != "MGtest" || !strings.Contains(req.Form.Get("Body"), "012345") {
			t.Fatal("incorrect SMS payload")
		}
		return &http.Response{StatusCode: status, Body: io.NopCloser(strings.NewReader("{}")), Header: make(http.Header)}, nil
	})
	if err := sender.SendOTP(context.Background(), "+919000000000", "012345"); err != nil {
		t.Fatal(err)
	}
	status = http.StatusTooManyRequests
	if err := sender.SendOTP(context.Background(), "+919000000000", "012345"); err == nil {
		t.Fatal("provider rejection treated as success")
	}
}
