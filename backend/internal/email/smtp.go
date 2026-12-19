package email

import (
	"context"
	"crypto/tls"
	"fmt"
	"net"
	"net/smtp"
)

type SMTPMailer struct {
	Address, From, Username, Password string
	AllowInsecureLocal                bool
}

func (m SMTPMailer) SendVerification(ctx context.Context, recipient, token string) error {
	host, _, err := net.SplitHostPort(m.Address)
	if err != nil {
		return err
	}
	conn, err := (&net.Dialer{}).DialContext(ctx, "tcp", m.Address)
	if err != nil {
		return err
	}
	defer conn.Close()
	if deadline, ok := ctx.Deadline(); ok {
		if err := conn.SetDeadline(deadline); err != nil {
			return err
		}
	}
	stop := context.AfterFunc(ctx, func() { _ = conn.Close() })
	defer stop()
	client, err := smtp.NewClient(conn, host)
	if err != nil {
		return err
	}
	defer client.Close()
	if ok, _ := client.Extension("STARTTLS"); ok {
		if err := client.StartTLS(&tls.Config{ServerName: host, MinVersion: tls.VersionTLS12}); err != nil {
			return err
		}
	} else if !m.AllowInsecureLocal {
		return fmt.Errorf("SMTP server does not support STARTTLS")
	}
	if m.Username != "" {
		if err := client.Auth(smtp.PlainAuth("", m.Username, m.Password, host)); err != nil {
			return err
		}
	}
	if err := client.Mail(m.From); err != nil {
		return err
	}
	if err := client.Rcpt(recipient); err != nil {
		return err
	}
	writer, err := client.Data()
	if err != nil {
		return err
	}
	// Recipient and sender are validated addresses; the token is URL-safe ASCII.
	message := fmt.Sprintf("From: %s\r\nTo: %s\r\nSubject: Verify your Namo Budha email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nYour Namo Budha verification token is:\r\n\r\n%s\r\n\r\nEnter this token in the app with a password you choose. It expires within 15 minutes. Ignore this message if you did not request it.\r\n", m.From, recipient, token)
	if _, err := writer.Write([]byte(message)); err != nil {
		return err
	}
	if err := writer.Close(); err != nil {
		return err
	}
	// The server has accepted the message at this point.
	_ = client.Quit()
	return nil
}
