-- Description is optional when loading a product (design spec §8.1: the only
-- required fields are photo, title, category, unit). The initial schema marked
-- it NOT NULL, which contradicts that.
alter table public.products alter column description drop not null;
