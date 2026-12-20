package product

import (
	"context"
	"errors"
	"io"
	"net/http"
	"strings"
	"testing"
)

type mockTransport func(*http.Request) (*http.Response, error)

func (m mockTransport) RoundTrip(req *http.Request) (*http.Response, error) { return m(req) }
func TestExpoTickets(t *testing.T) {
	for _, tc := range []struct {
		response string
		status   int
		want     error
	}{
		{`{"data":{"status":"ok","id":"ticket"}}`, 200, nil},
		{`{"data":{"status":"error","details":{"error":"DeviceNotRegistered"}}}`, 200, unregistered},
		{`{"data":{"status":"ok"}}`, 200, rejected},
		{"bad json", 200, rejected},
		{"", 429, rejected},
	} {
		client := &http.Client{Transport: mockTransport(func(req *http.Request) (*http.Response, error) {
			if req.URL.Host != "exp.host" || req.Header.Get("Authorization") != "Bearer fixture" {
				t.Fatal("provider config")
			}
			return &http.Response{StatusCode: tc.status, Body: io.NopCloser(strings.NewReader(tc.response))}, nil
		})}
		if got := expoSender("fixture", client)(context.Background(), "test"); !errors.Is(got, tc.want) {
			t.Fatal(got)
		}
	}
}
