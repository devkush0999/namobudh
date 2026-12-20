package httpapi

import (
	"context"
	"os"
	"sort"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

// Opt-in in-process workload. It cannot target a remote HTTP server.
func TestLocalReadLoad(t *testing.T) {
	if os.Getenv("NB_LOCAL_LOAD") != "1" {
		t.Skip("set NB_LOCAL_LOAD=1 for the disposable database benchmark")
	}
	f := setupProduct(t)
	const workers = 32
	const total = 1000
	paths := []string{"GET notifications", "GET villages", "GET account/sessions", "GET notifications/settings"}
	var failed atomic.Int64
	var wg sync.WaitGroup
	durations := make([]time.Duration, total)
	start := time.Now()
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := i; j < total; j += workers {
				then := time.Now()
				w := f.request(i%4, paths[(j+i/4)%len(paths)], "", "")
				durations[j] = time.Since(then)
				if w.Code != 200 {
					failed.Add(1)
				}
			}
		}()
	}
	wg.Wait()
	elapsed := time.Since(start)
	sort.Slice(durations, func(i, j int) bool { return durations[i] < durations[j] })
	t.Logf("requests=%d workers=%d accounts=4 failed=%d requests/s=%.1f p50=%s p95=%s p99=%s", total, workers, failed.Load(), total/elapsed.Seconds(), durations[499], durations[949], durations[989])
	if failed.Load() != 0 {
		t.Fail()
	}
	if err := f.pool.Ping(context.Background()); err != nil {
		t.Fatal(err)
	}
}
