package sms

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type MSG91Sender struct {
	authKey, templateID, otpVariable string
	client                           *http.Client
}

func NewMSG91Sender(authKey, templateID, otpVariable string) *MSG91Sender {
	return &MSG91Sender{authKey: authKey, templateID: templateID, otpVariable: otpVariable,
		client: &http.Client{Timeout: 10 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}}
}

func (s *MSG91Sender) SendOTP(ctx context.Context, phone, code string) error {
	// MSG91 Flow uses country-code digits and variables from the approved SMS template.
	body, err := json.Marshal(map[string]any{
		"template_id": s.templateID, "short_url": "0",
		"recipients": []map[string]string{{"mobiles": strings.TrimPrefix(phone, "+"), s.otpVariable: code}},
	})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://control.msg91.com/api/v5/flow", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("authkey", s.authKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Content-Type", "application/json")
	res, err := s.client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("SMS provider rejected request (status %d)", res.StatusCode)
	}
	payload, err := io.ReadAll(io.LimitReader(res.Body, 16385))
	if err != nil || len(payload) > 16384 {
		return errors.New("invalid SMS provider response")
	}
	var reply struct {
		Type string `json:"type"`
	}
	// MSG91 may return HTTP 200 with an application-level error.
	if err := json.Unmarshal(payload, &reply); err != nil || reply.Type != "success" {
		return errors.New("SMS provider did not accept request")
	}
	return nil
}
