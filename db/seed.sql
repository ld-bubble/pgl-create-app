-- Demo data. Runs ONCE, only on a freshly created database (before any user
-- data exists). After that it never runs again, so rows the user adds in the
-- preview survive reloads. Keep this to representative sample data; schema
-- belongs in db/migrations/, not here.

insert into notes (body) values
  ('Welcome to your new app ✨'),
  ('Describe a change in Reverse and an agent will build it.');
