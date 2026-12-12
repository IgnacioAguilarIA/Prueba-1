from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = (ROOT / "sql/47-harden-postgres-default-privileges-e87.sql").read_text(encoding="utf-8")
POSTCHECK = (ROOT / "sql/48-postcheck-default-privileges-e87-readonly.sql").read_text(encoding="utf-8")

checks = []
def check(name, condition):
    checks.append((name, bool(condition)))

check("SQL47 transaction is explicit", bool(re.search(r"\bBEGIN\s*;", MIGRATION, re.I)) and bool(re.search(r"\bCOMMIT\s*;", MIGRATION, re.I)))
check("SQL47 requires postgres session", "current_user <> 'postgres'" in MIGRATION and "session_user <> 'postgres'" in MIGRATION)
check("SQL47 checks role membership", "pg_has_role(current_user, v_postgres, 'MEMBER')" in MIGRATION)
check("SQL47 guards global defaults", "d.defaclnamespace = 0" in MIGRATION and "x.grantee IN (0, v_anon, v_authenticated)" in MIGRATION)
check("SQL47 guards PUBLIC schema ACL", "x.grantee = 0" in MIGRATION and "d.defaclnamespace = v_public" in MIGRATION)
check("SQL47 targets only postgres defaults", "ALTER DEFAULT PRIVILEGES FOR ROLE postgres" in MIGRATION and "ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin" not in MIGRATION)
check("SQL47 revokes anon table defaults", "REVOKE ALL PRIVILEGES ON TABLES FROM anon" in MIGRATION)
check("SQL47 revokes anon sequence defaults", "REVOKE ALL PRIVILEGES ON SEQUENCES FROM anon" in MIGRATION)
check("SQL47 removes special authenticated table defaults", "REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLES FROM authenticated" in MIGRATION)
check("SQL47 preserves authenticated CRUD via postcheck", all(f"'{p}'" in MIGRATION for p in ["SELECT", "INSERT", "UPDATE", "DELETE"]))
check("SQL47 includes MAINTAIN on shared tables", "REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLE" in MIGRATION)
check("SQL48 is read-only", not re.search(r"(?im)^\s*(ALTER|REVOKE|GRANT|INSERT|UPDATE|DELETE|DROP|TRUNCATE)\s+", POSTCHECK))
check("SQL48 checks managed supabase_admin defaults", "REVIEW_MANAGED_ROLE_DEFAULTS_UNCHANGED" in POSTCHECK)
check("SQL48 checks all four shared tables", all(f"('{t}')" in POSTCHECK for t in ["tasks", "personal_dates", "workout_exercises", "workout_logs"]))
check("Manual two-account checklist exists", (ROOT / "tests/MANUAL-E87.3-DOS-CUENTAS-Y-CAMBIO-DE-SESION.md").is_file())

for name, ok in checks:
    print(("PASS" if ok else "FAIL") + " — " + name)
print(f"\n{sum(ok for _, ok in checks)}/{len(checks)} static checks passed")
if not all(ok for _, ok in checks):
    raise SystemExit(1)
