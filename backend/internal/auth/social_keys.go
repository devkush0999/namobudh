package auth

import (
	"context"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"io"
	"math/big"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Public provider signing keys are cached per issuer. One request refreshes
// the cache while other requests wait, and unknown key IDs cannot force a
// network request for every invalid token.
type providerKeys struct {
	url                  string
	client               *http.Client
	mu                   sync.Mutex
	keys                 map[string]*rsa.PublicKey
	expiresAt, nextFetch time.Time
	fetching             chan struct{}
}

func newProviderKeys(url string, client *http.Client) *providerKeys {
	return &providerKeys{url: url, client: client}
}

func (c *providerKeys) Key(ctx context.Context, kid string) (*rsa.PublicKey, error) {
	if kid == "" || len(kid) > 256 {
		return nil, ErrInvalidSocialToken
	}
	for {
		c.mu.Lock()
		now := time.Now()
		if now.Before(c.expiresAt) {
			if key := c.keys[kid]; key != nil {
				c.mu.Unlock()
				return key, nil
			}
		}
		if c.fetching != nil {
			wait := c.fetching
			c.mu.Unlock()
			select {
			case <-ctx.Done():
				return nil, ctx.Err()
			case <-wait:
				continue
			}
		}
		if now.Before(c.nextFetch) {
			validCache := now.Before(c.expiresAt)
			c.mu.Unlock()
			if validCache {
				return nil, ErrInvalidSocialToken
			}
			return nil, ErrSocialProviderUnavailable
		}
		c.fetching = make(chan struct{})
		c.mu.Unlock()
		keys, ttl, err := c.fetch(ctx)
		c.mu.Lock()
		now = time.Now()
		if err == nil {
			c.keys = keys
			c.expiresAt = now.Add(ttl)
			c.nextFetch = now.Add(30 * time.Second)
			if c.expiresAt.Before(c.nextFetch) {
				c.nextFetch = c.expiresAt
			}
		} else {
			c.nextFetch = now.Add(2 * time.Second)
		}
		close(c.fetching)
		c.fetching = nil
		key := c.keys[kid]
		c.mu.Unlock()
		if err != nil {
			return nil, ErrSocialProviderUnavailable
		}
		if key == nil {
			return nil, ErrInvalidSocialToken
		}
		return key, nil
	}
}

func (c *providerKeys) fetch(ctx context.Context) (map[string]*rsa.PublicKey, time.Duration, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.url, nil)
	if err != nil {
		return nil, 0, err
	}
	resp, err := c.client.Do(req)
	if err != nil {
		return nil, 0, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, 0, ErrSocialProviderUnavailable
	}
	raw, err := io.ReadAll(io.LimitReader(resp.Body, 131073))
	if err != nil || len(raw) > 131072 {
		return nil, 0, ErrSocialProviderUnavailable
	}
	var set struct {
		Keys []struct {
			KID string `json:"kid"`
			KTY string `json:"kty"`
			ALG string `json:"alg"`
			Use string `json:"use"`
			N   string `json:"n"`
			E   string `json:"e"`
		} `json:"keys"`
	}
	if err := json.Unmarshal(raw, &set); err != nil {
		return nil, 0, ErrSocialProviderUnavailable
	}
	keys := make(map[string]*rsa.PublicKey)
	for _, jwk := range set.Keys {
		if jwk.KTY != "RSA" || jwk.ALG != "RS256" || jwk.Use != "sig" || jwk.KID == "" || len(jwk.KID) > 256 {
			continue
		}
		n, err := base64.RawURLEncoding.Strict().DecodeString(jwk.N)
		if err != nil || len(n) < 256 || len(n) > 1024 {
			continue
		}
		e, err := base64.RawURLEncoding.Strict().DecodeString(jwk.E)
		if err != nil || len(e) > 4 {
			continue
		}
		modulus := new(big.Int).SetBytes(n)
		exponent := new(big.Int).SetBytes(e).Int64()
		if modulus.BitLen() < 2048 || modulus.BitLen() > 8192 || exponent < 3 || exponent > 2147483647 || exponent%2 == 0 {
			continue
		}
		if _, duplicate := keys[jwk.KID]; duplicate {
			return nil, 0, ErrSocialProviderUnavailable
		}
		keys[jwk.KID] = &rsa.PublicKey{N: modulus, E: int(exponent)}
	}
	if len(keys) == 0 {
		return nil, 0, ErrSocialProviderUnavailable
	}
	return keys, keyCacheTTL(resp.Header.Get("Cache-Control")), nil
}

func keyCacheTTL(cacheControl string) time.Duration {
	ttl := 5 * time.Minute
	for _, directive := range strings.Split(cacheControl, ",") {
		directive = strings.TrimSpace(directive)
		if strings.EqualFold(directive, "no-store") || strings.EqualFold(directive, "no-cache") {
			return 0
		}
		key, value, ok := strings.Cut(directive, "=")
		if ok && strings.EqualFold(key, "max-age") {
			seconds, err := strconv.ParseInt(strings.Trim(value, `"`), 10, 64)
			if err == nil && seconds >= 0 {
				if seconds > 3600 {
					seconds = 3600
				}
				ttl = time.Duration(seconds) * time.Second
			}
		}
	}
	return ttl
}
