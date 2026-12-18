package httpapi

import (
	"net"
	"net/http"
	"sync"
	"time"
)

type window struct {
	count   int
	expires time.Time
}

// Per-process limiter. The peer address is used deliberately, without trusting
// caller-supplied forwarding headers.
type ipLimiter struct {
	mu        sync.Mutex
	windows   map[string]window
	nextSweep time.Time
	maxKeys   int
}

func newIPLimiter() *ipLimiter { return &ipLimiter{windows: make(map[string]window), maxKeys: 10000} }

func (l *ipLimiter) allow(remote string, now time.Time) bool {
	host, _, err := net.SplitHostPort(remote)
	if err != nil {
		host = remote
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	if !now.Before(l.nextSweep) {
		for key, w := range l.windows {
			if !now.Before(w.expires) {
				delete(l.windows, key)
			}
		}
		l.nextSweep = now.Add(time.Minute)
	}
	w, exists := l.windows[host]
	if !exists && len(l.windows) >= l.maxKeys {
		return false
	}
	if !now.Before(w.expires) {
		w = window{expires: now.Add(time.Minute)}
	}
	if w.count >= 5 {
		return false
	}
	w.count++
	l.windows[host] = w
	return true
}

func (l *ipLimiter) protect(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !l.allow(r.RemoteAddr, time.Now()) {
			w.Header().Set("Retry-After", "60")
			failure(w, http.StatusTooManyRequests, "RATE_LIMITED", "Try again in a minute.")
			return
		}
		next.ServeHTTP(w, r)
	})
}
