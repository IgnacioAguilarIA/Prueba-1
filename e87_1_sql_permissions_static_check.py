from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
sql44 = (ROOT / 'sql/44-tighten-anon-and-table-privileges-e87.sql').read_text()
sql45 = (ROOT / 'sql/45-postcheck-privileges-and-e61-prerequisites-e87-readonly.sql').read_text()
expected = ['tasks', 'personal_dates', 'workout_exercises', 'workout_logs']
checks = []
def check(name, ok):
    checks.append((name, bool(ok)))

for table in expected:
    check(f'SQL44 targets {table}', f"'{table}'" in sql44 and f'public.{table}' in sql44)
check('SQL44 revokes all anon table privileges', bool(re.search(r'revoke\s+all\s+privileges\s+on\s+table[\s\S]+?\sfrom\s+anon\s*;', sql44, re.I)))
check('SQL44 revokes only special authenticated privileges', bool(re.search(r'revoke\s+truncate\s*,\s*references\s*,\s*trigger\s+on\s+table[\s\S]+?\sfrom\s+authenticated\s*;', sql44, re.I)))
check('SQL44 does not revoke authenticated CRUD', not bool(re.search(r'revoke\s+(?:all\s+privileges|select|insert|update|delete)[^;]*\sfrom\s+authenticated', sql44, re.I)))
check('SQL44 preflights RLS, user_id and owner policy', all(x in sql44 for x in ['relrowsecurity', "attname='user_id'", 'pg_policies', 'auth.uid', 'user_id']))
check('SQL44 asserts anon has no remaining table privileges', "foreach v_priv in array array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']" in sql44 and "has_table_privilege('anon', v_oid, v_priv)" in sql44)
check('SQL44 asserts authenticated CRUD remains', "foreach v_priv in array array['SELECT','INSERT','UPDATE','DELETE']" in sql44 and "has_table_privilege('authenticated', v_oid, v_priv)" in sql44)
check('SQL44 asserts authenticated special privileges are removed', "foreach v_priv in array array['TRUNCATE','REFERENCES','TRIGGER']" in sql44 and "has_table_privilege('authenticated', v_oid, v_priv)" in sql44)
sql44_clean = re.sub(r'(?m)^\s*--.*$', '', sql44).strip()
check('SQL44 wraps changes in a transaction', sql44_clean.lower().startswith('begin;') and re.search(r'\bcommit\s*;', sql44_clean, re.I) is not None)

# SQL45 must remain read-only: remove SQL line comments, then inspect statements.
sql45_clean = re.sub(r'(?m)^\s*--.*$', '', sql45)
statements = [s.strip() for s in sql45_clean.split(';') if s.strip()]
first_words = []
for stmt in statements:
    cleaned = stmt.strip()
    if not cleaned:
        continue
    m = re.match(r'([A-Za-z]+)', cleaned)
    if m:
        first_words.append(m.group(1).upper())
check('SQL45 contains only read-only query statements', bool(first_words) and all(w in ('WITH','SELECT') for w in first_words))
check('SQL45 checks E61 quantity_known prerequisite', "column_name='quantity_known'" in sql45)
check('SQL45 checks weekly plan prerequisite', "to_regclass('public.nutrition_weekly_plan_items')" in sql45)
check('SQL45 checks default privileges', 'pg_default_acl' in sql45 and 'REVIEW_ANON_OR_PUBLIC_DEFAULTS' in sql45)

for name, ok in checks:
    print(('PASS' if ok else 'FAIL') + '\t' + name)
print(f'\n{sum(ok for _, ok in checks)}/{len(checks)} checks passed')
if not all(ok for _, ok in checks):
    raise SystemExit(1)
