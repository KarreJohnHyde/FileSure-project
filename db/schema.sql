CREATE TABLE IF NOT EXISTS filesure_companies (
  company_number text PRIMARY KEY CHECK (company_number ~ '^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$'),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  old_name text,
  state text NOT NULL,
  incorporated date NOT NULL,
  status text NOT NULL CHECK (status IN ('Active','Strike Off','Under Liquidation','Amalgamated')),
  paid_up_capital_inr bigint NOT NULL CHECK (paid_up_capital_inr >= 0)
);
CREATE INDEX IF NOT EXISTS filesure_state_status ON filesure_companies(state, status);
CREATE INDEX IF NOT EXISTS filesure_status ON filesure_companies(status);
CREATE INDEX IF NOT EXISTS filesure_name ON filesure_companies(lower(name));
CREATE INDEX IF NOT EXISTS filesure_old_name ON filesure_companies(lower(old_name));
