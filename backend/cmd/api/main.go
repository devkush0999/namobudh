package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/devkush0999/namobudh/backend/internal/config"
	"github.com/devkush0999/namobudh/backend/internal/email"
	"github.com/devkush0999/namobudh/backend/internal/httpapi"
	"github.com/jackc/pgx/v5/pgxpool"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(logger); err != nil {
		logger.Error("api stopped", "reason", err.Error())
		os.Exit(1)
	}
}

func run(logger *slog.Logger) error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	root, cancel := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer cancel()
	startup, stopStartup := context.WithTimeout(root, 10*time.Second)
	defer stopStartup()
	poolCfg, err := pgxpool.ParseConfig(cfg.DatabaseURL)
	if err != nil {
		return errors.New("invalid database configuration")
	}
	poolCfg.MaxConns = cfg.DBMaxConns
	poolCfg.MinConns = 0
	poolCfg.MaxConnLifetimeJitter = 5 * time.Minute
	pool, err := pgxpool.NewWithConfig(startup, poolCfg)
	if err != nil {
		return errors.New("database pool initialization failed")
	}
	defer pool.Close()
	if err := pool.Ping(startup); err != nil {
		return errors.New("database unavailable")
	}
	// Fail fast if migrations have not been applied.
	var table string
	if err := pool.QueryRow(startup, "SELECT 'auth_users'::regclass::text").Scan(&table); err != nil {
		return errors.New("apply database migrations before starting")
	}
	repo := auth.NewPostgresRegistrationRepository(pool)
	svc := auth.NewService(repo, auth.Argon2Hasher{}, cfg.HashConcurrency)
	tokens := auth.NewVerificationTokens(cfg.VerificationKey)
	verification := auth.NewVerificationService(repo, svc, tokens)
	mailer := email.SMTPMailer{Address: cfg.SMTPAddress, From: cfg.SMTPFrom, Username: cfg.SMTPUsername, Password: cfg.SMTPPassword, AllowInsecureLocal: cfg.SMTPAllowInsecureLocal}
	workerCtx, stopWorker := context.WithCancel(root)
	workerDone := make(chan struct{})
	go func() { defer close(workerDone); auth.RunVerificationDelivery(workerCtx, repo, mailer, tokens, logger) }()
	defer func() { stopWorker(); <-workerDone }()
	server := &http.Server{
		Addr:              cfg.Address,
		Handler:           httpapi.NewRouter(svc, verification, pool.Ping, logger),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    16 << 10,
	}
	stopped := make(chan error, 1)
	go func() { logger.Info("api listening", "address", cfg.Address); stopped <- server.ListenAndServe() }()
	select {
	case err := <-stopped:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	case <-root.Done():
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		defer cancel()
		if err := server.Shutdown(ctx); err != nil {
			_ = server.Close()
			return err
		}
		return nil
	}
}
