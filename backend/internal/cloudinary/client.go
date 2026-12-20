package cloudinary

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

type Client struct {
	base, key, secret string
	http              *http.Client
}

var ErrUnavailable = errors.New("cloud media unavailable")
var ErrInvalid = errors.New("invalid image")

func New(name, key, secret string) (*Client, error) {
	if name == "" && key == "" && secret == "" {
		return nil, nil
	}
	if !regexp.MustCompile("^[a-zA-Z0-9_-]+$").MatchString(name) || key == "" || secret == "" {
		return nil, errors.New("incomplete Cloudinary configuration")
	}
	return &Client{"https://api.cloudinary.com/v1_1/" + name, key, secret, &http.Client{Timeout: 3 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}}, nil
}

// Cloudinary signs sorted, unescaped values. Never accept caller-supplied signing parameters.
func (c *Client) sign(values url.Values) url.Values {
	keys := make([]string, 0, len(values))
	for k := range values {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	parts := make([]string, 0, len(keys))
	for _, k := range keys {
		parts = append(parts, k+"="+values.Get(k))
	}
	sum := sha256.Sum256([]byte(strings.Join(parts, "&") + c.secret))
	values.Set("signature", hex.EncodeToString(sum[:]))
	values.Set("api_key", c.key)
	return values
}
func params(id string) url.Values {
	return url.Values{"public_id": {"nb_" + id}, "type": {"authenticated"}, "timestamp": {strconv.FormatInt(time.Now().Unix(), 10)}}
}
func (c *Client) Upload(id string) map[string]any {
	p := params(id)
	p.Set("overwrite", "false")
	p.Set("format", "jpg")
	fields := map[string]string{}
	for key, v := range c.sign(p) {
		fields[key] = v[0]
	}
	return map[string]any{"id": id, "url": c.base + "/image/upload", "fields": fields, "max_bytes": 524288}
}
func (c *Client) Download(id string) string {
	p := params(id)
	p.Set("format", "jpg")
	p.Set("attachment", "false")
	p.Set("expires_at", strconv.FormatInt(time.Now().Add(5*time.Minute).Unix(), 10))
	return c.base + "/image/download?" + c.sign(p).Encode()
}
func (c *Client) Verify(ctx context.Context, id string) error {
	req, err := http.NewRequestWithContext(ctx, "GET", c.base+"/resources/image/authenticated/nb_"+id, nil)
	if err != nil {
		return err
	}
	req.SetBasicAuth(c.key, c.secret)
	res, err := c.http.Do(req)
	if err != nil {
		return ErrUnavailable
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return ErrUnavailable
	}
	var a struct {
		PublicID             string `json:"public_id"`
		Type, Format         string
		Bytes, Width, Height int
	}
	if json.NewDecoder(io.LimitReader(res.Body, 65536)).Decode(&a) != nil {
		return ErrUnavailable
	}
	if a.PublicID != "nb_"+id || a.Type != "authenticated" || a.Format != "jpg" || a.Bytes < 1 || a.Bytes > 524288 || a.Width < 1 || a.Height < 1 || a.Width > 1280 || a.Height > 1280 {
		return ErrInvalid
	}
	return nil
}
func (c *Client) Destroy(ctx context.Context, id string) error {
	p := params(id)
	p.Set("invalidate", "true")
	req, err := http.NewRequestWithContext(ctx, "POST", c.base+"/image/destroy", strings.NewReader(c.sign(p).Encode()))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	res, err := c.http.Do(req)
	if err != nil {
		return ErrUnavailable
	}
	defer res.Body.Close()
	var reply struct{ Result string }
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 8192)).Decode(&reply) != nil || reply.Result != "ok" && reply.Result != "not found" {
		return ErrUnavailable
	}
	return nil
}
