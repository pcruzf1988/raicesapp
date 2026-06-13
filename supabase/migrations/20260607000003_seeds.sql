-- Categories (top-level)
insert into public.categories (slug, name, icon) values
  ('verduras', 'Verduras', 'carrot'),
  ('frutas', 'Frutas', 'apple'),
  ('conservas', 'Conservas', 'jar'),
  ('granos', 'Granos y harinas', 'wheat'),
  ('lacteos', 'Lácteos', 'milk'),
  ('hierbas', 'Hierbas y aromáticas', 'sprout'),
  ('carnes', 'Carnes', 'beef'),
  ('apicultura', 'Apicultura', 'honey-pot');

-- Badges
insert into public.badges (slug, name, description, color, requires_verification) values
  ('agroecologico', 'Agroecológico', 'Producción que respeta los ciclos naturales y la biodiversidad.', '#5C7A3A', true),
  ('sin-agroquimicos', 'Sin agroquímicos', 'Cultivado sin pesticidas ni fertilizantes sintéticos.', '#2E7F77', true),
  ('comercio-justo', 'Comercio justo', 'Precios y prácticas que respetan la dignidad del productor.', '#C9482F', false),
  ('cooperativa', 'Cooperativa', 'Productor parte de una cooperativa local.', '#D9A52E', false),
  ('produccion-familiar', 'Producción familiar', 'Producción a pequeña escala de núcleo familiar.', '#E37A3D', false),
  ('tradicion-ancestral', 'Tradición ancestral', 'Prácticas heredadas de saberes ancestrales indígenas.', '#3D2817', false);

-- Regions — Jujuy seed (18 localidades)
insert into public.regions (province, locality) values
  ('Jujuy', 'San Salvador de Jujuy'),
  ('Jujuy', 'Tilcara'),
  ('Jujuy', 'Humahuaca'),
  ('Jujuy', 'Maimará'),
  ('Jujuy', 'Purmamarca'),
  ('Jujuy', 'Tumbaya'),
  ('Jujuy', 'Volcán'),
  ('Jujuy', 'La Quiaca'),
  ('Jujuy', 'Abra Pampa'),
  ('Jujuy', 'Susques'),
  ('Jujuy', 'El Carmen'),
  ('Jujuy', 'Perico'),
  ('Jujuy', 'Monterrico'),
  ('Jujuy', 'Yala'),
  ('Jujuy', 'San Pedro de Jujuy'),
  ('Jujuy', 'Libertador General San Martín'),
  ('Jujuy', 'Iturbe'),
  ('Jujuy', 'Cieneguillas');
