# Funnel Management Backend

## Schema (PostgreSQL)

```sql
CREATE TYPE funnel_status AS ENUM ('active', 'draft', 'inactive');

CREATE TABLE funnels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name TEXT NOT NULL,
    domain TEXT NOT NULL,
    goal TEXT,
    currency TEXT DEFAULT 'LYD',
    status funnel_status DEFAULT 'active',
    steps_count INT DEFAULT 1,
    conversions INT DEFAULT 0,
    revenue DECIMAL(12, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_funnels_user ON funnels(user_id);
```

## API Endpoints (Express)

### GET /api/funnels
Returns list of funnels for the authenticated user.
Query Params: `search`, `status`, `sort`

### POST /api/funnels
Create a new funnel.
Body:
```json
{
  "name": "My Funnel",
  "domain": "sub.webly.ly",
  "goal": "sell",
  "currency": "LYD"
}
```

### POST /api/funnels/:id/duplicate
Duplicate an existing funnel.

### PATCH /api/funnels/:id
Update funnel details.

### DELETE /api/funnels/:id
Soft or Hard delete funnel.

## WebSocket Events
- `funnel.created`: Notify frontend to refresh list.
- `funnel.updated`: Notify frontend of status changes.
