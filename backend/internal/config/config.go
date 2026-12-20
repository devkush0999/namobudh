package config

import (
	"bytes"
	"encoding/base64"
	"fmt"
	"net"
	"net/mail"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Address, DatabaseURL                                       string
	DBMaxConns                                                 int32
	HashConcurrency                                            int
	VerificationKey, AccessKey, ResetKey, PhoneOTPKey          []byte
	SMTPAddress, SMTPFrom, SMTPUsername, SMTPPassword          string
	SMTPAllowInsecureLocal                                     bool
	SMSDriver, MSG91AuthKey, MSG91TemplateID, MSG91OTPVariable string
	GoogleClientIDs, AppleClientIDs                            []string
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
	case "msg91":
		cfg.MSG91AuthKey = os.Getenv("SMS_MSG91_AUTH_KEY")
		cfg.MSG91TemplateID = os.Getenv("SMS_MSG91_TEMPLATE_ID")
		cfg.MSG91OTPVariable = os.Getenv("SMS_MSG91_OTP_VARIABLE")
		if cfg.MSG91AuthKey == "" || cfg.MSG91TemplateID == "" || !validOTPVariable(cfg.MSG91OTPVariable) {
			return cfg, fmt.Errorf("MSG91 auth key, approved template ID and OTP variable are required")
		}
	default:
		return cfg, fmt.Errorf("SMS_DRIVER must be mailpit or msg91")
	}
	cfg.GoogleClientIDs = clientIDs(os.Getenv("GOOGLE_CLIENT_IDS"))
	cfg.AppleClientIDs = clientIDs(os.Getenv("APPLE_CLIENT_IDS"))
	return cfg, nil
}

func validOTPVariable(value string) bool {
	if value == "" || len(value) > 64 || strings.EqualFold(value, "mobiles") {
		return false
	}
	for _, r := range value {
		if !(r >= 'a' && r <= 'z' || r >= 'A' && r <= 'Z' || r >= '0' && r <= '9' || r == '_') {
			return false
		}
	}
	return true
}
func clientIDs(raw string) []string {
	var ids []string
	for _, id := range strings.Split(raw, ",") {
		if trimmed := strings.TrimSpace(id); trimmed != "" {
			ids = append(ids, trimmed)
		}
	}
	return ids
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
