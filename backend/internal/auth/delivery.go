package auth

import (
	"context"
	"log/slog"
	"time"
)

type ChallengeDelivery struct {
	Destination, ChallengeID, LeaseID string
}

type ChallengeQueue interface {
	ClaimDelivery(context.Context) (*ChallengeDelivery, error)
	AcknowledgeDelivery(context.Context, ChallengeDelivery) error
}

type SendChallenge func(context.Context, string, string) error

// RunChallengeDelivery runs until shutdown. Multiple instances can process
// the queue concurrently; the repository leases each row before sending.
func RunChallengeDelivery(ctx context.Context, queue ChallengeQueue, send SendChallenge, issue func(string, string) string, purpose string, logger *slog.Logger) {
	for ctx.Err() == nil {
		claimCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		delivery, err := queue.ClaimDelivery(claimCtx)
		cancel()
		if err == nil && delivery != nil {
			sendCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
			err = send(sendCtx, delivery.Destination, issue(delivery.Destination, delivery.ChallengeID))
			cancel()
			if err == nil {
				ackCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
				err = queue.AcknowledgeDelivery(ackCtx, *delivery)
				cancel()
				if err == nil {
					continue
				}
			}
			// Lease expiry schedules a retry; logging excludes destination and code.
			logger.Warn("challenge delivery will retry if eligible", "purpose", purpose)
		} else if err != nil {
			logger.Warn("challenge queue unavailable", "purpose", purpose)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(time.Second):
		}
	}
}
