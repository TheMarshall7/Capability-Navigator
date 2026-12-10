# Builds supabase/setup-everything.sql from supabase/migrations: one script that is safe to run
# on any database state. Usage: python scripts/db/make-setup.py <repo root>
import re, sys, os
root = sys.argv[1]
mig = os.path.join(root, 'supabase', 'migrations')
files = sorted(f for f in os.listdir(mig) if f.endswith('.sql'))
parts = []
for f in files:
    s = open(os.path.join(mig, f), encoding='utf-8').read()
    # policies: drop first so re-running never fails
    def pol(m):
        return f'drop policy if exists {m.group(2)} on {m.group(3)};\n{m.group(1)}'
    s = re.sub(r'(?i)(create policy\s+("[^"]+"|\w+)\s+on\s+([\w.]+))', pol, s)
    # triggers
    def trig(m):
        return f'drop trigger if exists {m.group(2)} on {m.group(3)};\n{m.group(1)}'
    s = re.sub(r'(?is)(create trigger\s+(\w+)\b.*?\s+on\s+([\w.]+))', trig, s)
    # indexes
    s = re.sub(r'(?i)create (unique )?index (?!if not exists)', lambda m: f'create {m.group(1) or ""}index if not exists ', s)
    # plain views
    s = re.sub(r'(?i)create view ', 'create or replace view ', s)
    # seed rows only once
    m = re.search(r'(?is)insert into (public\.competitive_intel) \(([^)]*)\)\s*values(.*?\));[ \t]*(?:\n|$)', s)
    if m:
        s = s[:m.start()] + f'insert into {m.group(1)} ({m.group(2)})\nselect * from (values{m.group(3)}\n) as seed ({m.group(2)})\nwhere not exists (select 1 from {m.group(1)});' + s[m.end():]
    parts.append(f'\n-- ══════════════════════════════════════════════════════════════════════════\n-- {f}\n-- ══════════════════════════════════════════════════════════════════════════\n{s.strip()}\n')
grants = open(os.path.join(root, 'supabase', 'grants.sql'), encoding='utf-8').read()
head = """-- ============================================================================
-- Youbility: the whole database in one go (migrations 001 to 010, then grants).
-- Safe to run on an empty project AND on one where some or all of this already
-- exists: every step skips or replaces what is already there, and no data is
-- deleted. Paste it all into the Supabase SQL Editor and press Run.
-- Generated from supabase/migrations by scripts/db/make-setup.py. Don't edit by hand.
-- ============================================================================
"""
out = head + ''.join(parts) + '\n-- ══════════════════════════════════════════════════════════════════════════\n-- grants.sql (API access; Row Level Security still decides which rows each user sees)\n-- ══════════════════════════════════════════════════════════════════════════\n' + grants.strip() + '\n'
open(os.path.join(root, 'supabase', 'setup-everything.sql'), 'w', encoding='utf-8', newline='\n').write(out)
print(len(out.splitlines()), 'lines')
