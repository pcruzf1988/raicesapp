-- auto_expose_new_tables = false also suppresses the implicit grant to the
-- trusted backend role. service_role bypasses RLS but still needs table-level
-- privileges to reach tables through the Data API — most importantly to read
-- `inquiries`, which is designed to be readable ONLY by service_role.
grant select, insert, update, delete
  on all tables in schema public
  to service_role;
