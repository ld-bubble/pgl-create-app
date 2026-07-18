-- Demo data. Runs ONCE, only on a freshly created database (before any user
-- data exists). After that it never runs again, so rows the user adds in the
-- preview survive reloads. Keep this to representative sample data; schema
-- belongs in db/migrations/, not here.

with inserted_lists as (
  insert into lists (name, position) values
    ('To Do', 0),
    ('In Progress', 1),
    ('Done', 2)
  returning id, name
),
todo as (
  select id from inserted_lists where name = 'To Do'
)
insert into notes (body, list_id)
select body, (select id from todo)
from (values
  ('Welcome to your new app ✨'),
  ('Describe a change in Reverse and an agent will build it.')
) as t(body);
