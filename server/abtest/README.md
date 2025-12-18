# A/B Testing System Backend

This module provides the backend infrastructure for the WebLY A/B Testing system.

## Database Schema (PostgreSQL)

Run the following SQL to set up the tables:

```sql
-- Main A/B Tests Table
CREATE TABLE ab_tests (
    id TEXT PRIMARY KEY,
    funnel_id TEXT NOT NULL,
    page_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK (status IN ('draft', 'running', 'paused', 'concluded')),
    primary_metric TEXT CHECK (primary_metric IN ('conversion_rate', 'revenue_per_visitor')),
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    winner_variant_id TEXT,
    auto_stop_enabled BOOLEAN DEFAULT FALSE,
    min_sample_required INT DEFAULT 1000,
    ai_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Variants Table
CREATE TABLE ab_variants (
    id TEXT PRIMARY KEY,
    test_id TEXT REFERENCES ab_tests(id),
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('control', 'variant')),
    traffic_allocation FLOAT DEFAULT 0.5,
    current_probability FLOAT DEFAULT 0.5, -- For Thompson Sampling
    
    -- Stats Cache (Updated by Worker)
    visitors INT DEFAULT 0,
    conversions INT DEFAULT 0,
    revenue DECIMAL(10, 2) DEFAULT 0,
    
    -- Bayesian Stats Cache
    conversion_rate FLOAT DEFAULT 0,
    prob_to_win FLOAT DEFAULT 0,
    credible_interval_lo FLOAT DEFAULT 0,
    credible_interval_hi FLOAT DEFAULT 0,
    
    -- If AI generated, store the suggested changes
    patch_content JSONB
);

-- Event Log (Raw Ingestion)
-- Ideally, use a timeseries DB or high-throughput store (ClickHouse/Elastic) for production
CREATE TABLE ab_events (
    id SERIAL PRIMARY KEY,
    test_id TEXT NOT NULL,
    variant_id TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    event_type TEXT CHECK (event_type IN ('view', 'conversion')),
    value DECIMAL(10, 2), -- Revenue
    created_at TIMESTAMPTZ DEFAULT NOW(),
    meta JSONB
);
CREATE INDEX idx_ab_events_test_variant ON ab_events(test_id, variant_id);
```

## Bayesian Engine (`bayesian.ts`)
This class handles the statistical heavy lifting. It uses Monte Carlo simulations with Beta distributions to calculate the "Probability to Win" for each variant.

**Performance Note:** Simulation is CPU intensive. In production, offload `BayesianEngine.calculateStats` to a background worker job (e.g., BullMQ) running every hour or when significant traffic thresholds are met.

## Allocator Service
To implement the allocator:
1. Check `ab_tests` for active tests on the requested `page_id`.
2. check for existing visitor cookie/session consistency.
3. If new visitor, use `current_probability` from `ab_variants` for Weighted Random Selection (Thompson Sampling) or just `traffic_allocation`.
4. Return the selected `variant_id`.

## Integration
- **Frontend**: Connects to `abTestService` which should call the endpoints exposing these tables.
- **Tracking**: Use the existing tracking pixel/endpoint to fire `view` and `conversion` events, tagging them with the active `test_id` and `variant_id`.
