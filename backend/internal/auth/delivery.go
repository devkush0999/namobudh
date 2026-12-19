package auth

import (
	"context"
	"log/slog"
	"time"
)

type VerificationDelivery struct {
	Email, ChallengeID, LeaseID string
}

type VerificationQueue interface {
	ClaimVerificationEmail(context.Context) (*VerificationDelivery, error)
	AcknowledgeVerificationEmail(context.Context, VerificationDelivery) error
}

type VerificationMailer interface {
	SendVerification(context.Context, string, string) error
}

// RunVerificationDelivery runs until shutdown. Multiple instances can process
// the queue concurrently; the repository leases each row before sending.
func RunVerificationDelivery(ctx context.Context, queue VerificationQueue, mailer VerificationMailer, tokens VerificationTokens, logger *slog.Logger) {
	for ctx.Err() == nil {
		claimCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		delivery, err := queue.ClaimVerificationEmail(claimCtx)
		cancel()
		if err == nil && delivery != nil {
			sendCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
			err = mailer.SendVerification(sendCtx, delivery.Email, tokens.Issue(delivery.Email, delivery.ChallengeID))
			cancel()
			if err == nil {
				ackCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
				err = queue.AcknowledgeVerificationEmail(ackCtx, *delivery)
				cancel()
				if err == nil {
					continue
				}
			}
			// Lease expiry schedules a retry; logging excludes email and token.
			logger.Warn("verification email delivery will retry if eligible")
		} else if err != nil {
			logger.Warn("verification email queue unavailable")
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(time.Second):
		}
	}
}
