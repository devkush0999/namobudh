package sms

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

type TwilioSender struct {
	accountSID, authToken, messagingServiceSID string
	client                                     *http.Client
}

func NewTwilioSender(accountSID, authToken, messagingServiceSID string) *TwilioSender {
	return &TwilioSender{accountSID: accountSID, authToken: authToken, messagingServiceSID: messagingServiceSID,
		client: &http.Client{Timeout: 10 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}}
}

func (s *TwilioSender) SendOTP(ctx context.Context, phone, code string) error {
	payload := url.Values{
		"To":                  {phone},
		"MessagingServiceSid": {s.messagingServiceSID},
		"Body":                {fmt.Sprintf("Your Namo Budha verification code is %s. It expires within 5 minutes. Do not share it.", code)},
	}
	endpoint := "https://api.twilio.com/2010-04-01/Accounts/" + s.accountSID + "/Messages.json"
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, strings.NewReader(payload.Encode()))
	if err != nil {
		return err
	}
	req.SetBasicAuth(s.accountSID, s.authToken)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	res, err := s.client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 4096))
	if res.StatusCode != http.StatusCreated {
		return fmt.Errorf("SMS provider rejected request (status %d)", res.StatusCode)
	}
	return nil
}
