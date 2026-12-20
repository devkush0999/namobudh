package config

import (
	"bytes"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"net"
	"net/mail"
	"os"
	"strconv"
)

type Config struct {
	Address, DatabaseURL                                                    string
	DBMaxConns                                                              int32
	HashConcurrency                                                         int
	VerificationKey, AccessKey, ResetKey, PhoneOTPKey                       []byte
	SMTPAddress, SMTPFrom, SMTPUsername, SMTPPassword                       string
	SMTPAllowInsecureLocal                                                  bool
	SMSDriver, TwilioAccountSID, TwilioAuthToken, TwilioMessagingServiceSID string
}

func Load() (Config, error) {
	cfg := Config{
		Address:     os.Getenv("HTTP_ADDR"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
	}
	if cfg.Address == "" {
		cfg.Address = "127.0.0.1:8082"
	}
	if cfg.DatabaseURL == "" {
		return cfg, fmt.Errorf("DATABASE_URL is required")
	}
	db, err := integer("DB_MAX_CONNS", 16, 1, 200)
	if err != nil {
		return cfg, err
	}
	hashes, err := integer("AUTH_HASH_CONCURRENCY", 4, 1, 64)
	if err != nil {
		return cfg, err
	}
	cfg.DBMaxConns = int32(db)
	cfg.HashConcurrency = hashes
	cfg.VerificationKey, err = base64.StdEncoding.DecodeString(os.Getenv("AUTH_VERIFICATION_SECRET"))
	if err != nil || len(cfg.VerificationKey) != 32 {
		return cfg, fmt.Errorf("AUTH_VERIFICATION_SECRET must be a base64-encoded 32-byte key")
	}
	cfg.AccessKey, err = base64.StdEncoding.DecodeString(os.Getenv("AUTH_ACCESS_SECRET"))
	if err != nil || len(cfg.AccessKey) != 32 || bytes.Equal(cfg.AccessKey, cfg.VerificationKey) {
		return cfg, fmt.Errorf("AUTH_ACCESS_SECRET must be a separate base64-encoded 32-byte key")
	}
	cfg.ResetKey, err = base64.StdEncoding.DecodeString(os.Getenv("AUTH_PASSWORD_RESET_SECRET"))
	if err != nil || len(cfg.ResetKey) != 32 || bytes.Equal(cfg.ResetKey, cfg.VerificationKey) || bytes.Equal(cfg.ResetKey, cfg.AccessKey) {
		return cfg, fmt.Errorf("AUTH_PASSWORD_RESET_SECRET must be a separate base64-encoded 32-byte key")
	}
	cfg.PhoneOTPKey, err = base64.StdEncoding.DecodeString(os.Getenv("AUTH_PHONE_OTP_SECRET"))
	if err != nil || len(cfg.PhoneOTPKey) != 32 || bytes.Equal(cfg.PhoneOTPKey, cfg.VerificationKey) || bytes.Equal(cfg.PhoneOTPKey, cfg.AccessKey) || bytes.Equal(cfg.PhoneOTPKey, cfg.ResetKey) {
		return cfg, fmt.Errorf("AUTH_PHONE_OTP_SECRET must be a separate base64-encoded 32-byte key")
	}
	cfg.SMTPAddress = os.Getenv("SMTP_ADDR")
	cfg.SMTPFrom = os.Getenv("SMTP_FROM")
	cfg.SMTPUsername = os.Getenv("SMTP_USERNAME")
	cfg.SMTPPassword = os.Getenv("SMTP_PASSWORD")
	host, port, err := net.SplitHostPort(cfg.SMTPAddress)
	if err != nil || host == "" || port == "" {
		return cfg, fmt.Errorf("SMTP_ADDR must be host:port")
	}
	from, err := mail.ParseAddress(cfg.SMTPFrom)
	if err != nil || from.Address != cfg.SMTPFrom {
		return cfg, fmt.Errorf("SMTP_FROM must be a plain email address")
	}
	if (cfg.SMTPUsername == "") != (cfg.SMTPPassword == "") {
		return cfg, fmt.Errorf("SMTP_USERNAME and SMTP_PASSWORD must be provided together")
	}
	if raw := os.Getenv("SMTP_ALLOW_INSECURE_LOCAL"); raw != "" {
		cfg.SMTPAllowInsecureLocal, err = strconv.ParseBool(raw)
		if err != nil {
			return cfg, fmt.Errorf("SMTP_ALLOW_INSECURE_LOCAL must be true or false")
		}
	}
	if cfg.SMTPAllowInsecureLocal {
		ip := net.ParseIP(host)
		if (ip == nil || !ip.IsLoopback()) || cfg.SMTPUsername != "" {
			return cfg, fmt.Errorf("insecure SMTP is allowed only for a loopback IP without credentials")
		}
	}
	cfg.SMSDriver = os.Getenv("SMS_DRIVER")
	switch cfg.SMSDriver {
	case "mailpit":
		ip := net.ParseIP(host)
		if ip == nil || !ip.IsLoopback() || !cfg.SMTPAllowInsecureLocal {
			return cfg, fmt.Errorf("local SMS capture requires loopback Mailpit SMTP")
		}
	case "twilio":
		cfg.TwilioAccountSID = os.Getenv("SMS_TWILIO_ACCOUNT_SID")
		cfg.TwilioAuthToken = os.Getenv("SMS_TWILIO_AUTH_TOKEN")
		cfg.TwilioMessagingServiceSID = os.Getenv("SMS_TWILIO_MESSAGING_SERVICE_SID")
		if !validSID(cfg.TwilioAccountSID, "AC") || cfg.TwilioAuthToken == "" || !validSID(cfg.TwilioMessagingServiceSID, "MG") {
			return cfg, fmt.Errorf("Twilio SMS credentials and messaging service SID are required")
		}
	default:
		return cfg, fmt.Errorf("SMS_DRIVER must be mailpit or twilio")
	}
	return cfg, nil
}

func validSID(value, prefix string) bool {
	if len(value) != 34 || value[:2] != prefix {
		return false
	}
	_, err := hex.DecodeString(value[2:])
	return err == nil
}

func integer(name string, fallback, min, max int) (int, error) {
	raw := os.Getenv(name)
	if raw == "" {
		return fallback, nil
	}
	n, err := strconv.Atoi(raw)
	if err != nil || n < min || n > max {
		return 0, fmt.Errorf("%s must be an integer between %d and %d", name, min, max)
	}
	return n, nil
}
