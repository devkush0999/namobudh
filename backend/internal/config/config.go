package config

import (
	"fmt"
	"os"
	"strconv"
)

type Config struct {
	Address, DatabaseURL string
	DBMaxConns           int32
	HashConcurrency      int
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
	return cfg, nil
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
