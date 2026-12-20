package auth

import (
	"context"
	"log/slog"
	"time"
)

type EmailDelivery struct {
	Email, ChallengeID, LeaseID string
}

type EmailQueue interface {
	ClaimEmail(context.Context) (*EmailDelivery, error)
	AcknowledgeEmail(context.Context, EmailDelivery) error
}

type SendChallengeEmail func(context.Context, string, string) error

// RunChallengeDelivery runs until shutdown. Multiple instances can process
// the queue concurrently; the repository leases each row before sending.
func RunChallengeDelivery(ctx context.Context, queue EmailQueue, send SendChallengeEmail, tokens EmailChallengeTokens, logger *slog.Logger) {
	for ctx.Err() == nil {
		claimCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		delivery, err := queue.ClaimEmail(claimCtx)
		cancel()
		if err == nil && delivery != nil {
			sendCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
			err = send(sendCtx, delivery.Email, tokens.Issue(delivery.Email, delivery.ChallengeID))
			cancel()
			if err == nil {
				ackCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
				err = queue.AcknowledgeEmail(ackCtx, *delivery)
				cancel()
				if err == nil {
					continue
				}
			}
			// Lease expiry schedules a retry; logging excludes email and token.
			logger.Warn("challenge email delivery will retry if eligible", "purpose", tokens.purpose)
		} else if err != nil {
			logger.Warn("challenge email queue unavailable", "purpose", tokens.purpose)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(time.Second):
		}
	}
}
