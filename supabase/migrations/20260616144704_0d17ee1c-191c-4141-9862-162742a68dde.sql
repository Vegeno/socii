
-- LOCATIONS
INSERT INTO public.locations (slug, name, region, sort_order) VALUES
  ('lagos', 'Lagos', 'South West', 1),
  ('abuja', 'Abuja', 'FCT', 2),
  ('port-harcourt', 'Port Harcourt', 'South South', 3),
  ('benin-city', 'Benin City', 'South South', 4),
  ('uyo', 'Uyo', 'South South', 5),
  ('calabar', 'Calabar', 'South South', 6),
  ('enugu', 'Enugu', 'South East', 7);

-- CATEGORIES (top-level)
INSERT INTO public.categories (slug, name, description, type, sort_order) VALUES
  ('hotels', 'Hotels', 'Premium stays and boutique hotels across Nigeria', 'service', 1),
  ('restaurants', 'Restaurants', 'Hand-picked restaurants and dining experiences', 'service', 2),
  ('salons', 'Salons', 'Top-rated beauty, barbing and hair salons', 'service', 3),
  ('phones', 'Phones', 'Smartphones and accessories', 'commodity', 4),
  ('laptops', 'Laptops', 'Laptops for work, study and creative pros', 'commodity', 5),
  ('fashion', 'Fashion', 'Curated fashion picks for him and her', 'commodity', 6);

-- SERVICES
WITH cat AS (SELECT id, slug FROM public.categories),
     loc AS (SELECT id, slug FROM public.locations)
INSERT INTO public.services (slug, name, short_description, description, category_id, location_id, address, phone, whatsapp, website, hours, images, price_from, rating, review_count, is_featured)
SELECT * FROM (VALUES
  ('eko-signature-lagos', 'Eko Signature Hotel', 'Iconic luxury on Victoria Island', 'A landmark 5-star hotel overlooking the Lagos lagoon, offering refined suites, fine dining and a serene spa.', (SELECT id FROM cat WHERE slug='hotels'), (SELECT id FROM loc WHERE slug='lagos'), '1415 Adetokunbo Ademola, Victoria Island, Lagos', '+2348134619902', '+2348134619902', 'https://example.com/eko', '{"mon_fri":"24/7","sat_sun":"24/7"}'::jsonb, '["https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600"]'::jsonb, 85000, 4.8, 412, true),
  ('transcorp-hilton-abuja', 'Transcorp Hilton Abuja', 'The capital''s most celebrated address', 'Iconic five-star hotel in the heart of Abuja, world-class restaurants and an executive lounge with skyline views.', (SELECT id FROM cat WHERE slug='hotels'), (SELECT id FROM loc WHERE slug='abuja'), '1 Aguiyi Ironsi Street, Maitama, Abuja', '+2348134619902', '+2348134619902', 'https://example.com/transcorp', '{}'::jsonb, '["https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1600"]'::jsonb, 120000, 4.9, 891, true),
  ('le-meridien-uyo', 'Le Méridien Uyo', 'Resort-style stay in Akwa Ibom', 'Boutique resort with a championship golf course, infinity pool and warm Akwa Ibom hospitality.', (SELECT id FROM cat WHERE slug='hotels'), (SELECT id FROM loc WHERE slug='uyo'), 'Nsikak Eduok Avenue, Uyo', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1600"]'::jsonb, 75000, 4.7, 234, false),
  ('protea-port-harcourt', 'Protea Hotel Select', 'Elegant business stay in PH', 'Tasteful rooms and excellent service in the GRA, minutes from the city centre.', (SELECT id FROM cat WHERE slug='hotels'), (SELECT id FROM loc WHERE slug='port-harcourt'), 'Olu Obasanjo Way, GRA, Port Harcourt', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1600"]'::jsonb, 65000, 4.5, 156, false),
  ('terra-kulture-restaurant', 'Terra Kulture', 'Nigerian cuisine, refined', 'A celebration of Nigerian culture and contemporary cuisine, with a gallery, theatre and lounge.', (SELECT id FROM cat WHERE slug='restaurants'), (SELECT id FROM loc WHERE slug='lagos'), 'Plot 1376 Tiamiyu Savage, VI, Lagos', '+2348134619902', '+2348134619902', NULL, '{"mon_fri":"10:00-22:00","sat_sun":"11:00-23:00"}'::jsonb, '["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600"]'::jsonb, 8000, 4.7, 312, true),
  ('nkoyo-restaurant-calabar', 'Nkoyo Restaurant', 'Heritage Calabar dining', 'Beloved local institution serving Efik delicacies in a warm, family-style setting.', (SELECT id FROM cat WHERE slug='restaurants'), (SELECT id FROM loc WHERE slug='calabar'), 'Marian Road, Calabar', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600"]'::jsonb, 4500, 4.8, 198, true),
  ('bungalow-abuja', 'Bungalow Restaurant', 'Modern grill, Abuja vibe', 'Smoke-fired grills, fresh seafood and signature cocktails on a leafy terrace.', (SELECT id FROM cat WHERE slug='restaurants'), (SELECT id FROM loc WHERE slug='abuja'), 'Plot 252 Herbert Macaulay Way, Abuja', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600"]'::jsonb, 12000, 4.6, 271, false),
  ('ouida-books-cafe-enugu', 'Ouida Books & Café', 'Coffee and conversation', 'A cosy bookshop café where slow coffee meets contemporary Nigerian literature.', (SELECT id FROM cat WHERE slug='restaurants'), (SELECT id FROM loc WHERE slug='enugu'), 'Independence Layout, Enugu', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1600"]'::jsonb, 3500, 4.6, 92, false),
  ('house-of-tara-lagos', 'House of Tara Beauty Lounge', 'Signature makeup & beauty', 'Iconic Nigerian beauty brand offering bridal, editorial and everyday looks.', (SELECT id FROM cat WHERE slug='salons'), (SELECT id FROM loc WHERE slug='lagos'), 'Lekki Phase 1, Lagos', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1600"]'::jsonb, 15000, 4.8, 442, true),
  ('zaron-spa-abuja', 'Zaron Studio & Spa', 'Hair, nails, brows, glow', 'Full-service salon and spa in Abuja with a loyal clientele.', (SELECT id FROM cat WHERE slug='salons'), (SELECT id FROM loc WHERE slug='abuja'), 'Wuse 2, Abuja', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1600"]'::jsonb, 10000, 4.7, 215, false),
  ('the-barber-edition-benin', 'The Barber Edition', 'Premium barbering for men', 'A modern barbershop with hot-towel shaves, beard sculpting and grooming consultations.', (SELECT id FROM cat WHERE slug='salons'), (SELECT id FROM loc WHERE slug='benin-city'), 'GRA, Benin City', '+2348134619902', '+2348134619902', NULL, '{}'::jsonb, '["https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1600"]'::jsonb, 5000, 4.6, 84, false)
) AS v(slug, name, short_description, description, category_id, location_id, address, phone, whatsapp, website, hours, images, price_from, rating, review_count, is_featured);

-- PRODUCTS
WITH cat AS (SELECT id, slug FROM public.categories)
INSERT INTO public.products (slug, name, short_description, description, category_id, brand, price, images, features, rating, review_count, is_featured)
SELECT * FROM (VALUES
  ('iphone-15-pro-max', 'iPhone 15 Pro Max 256GB', 'Titanium. A17 Pro. Pro camera system.', 'The most powerful iPhone yet. Titanium design, A17 Pro chip, and a pro camera system with 5x telephoto zoom.', (SELECT id FROM cat WHERE slug='phones'), 'Apple', 1850000, '["https://images.unsplash.com/photo-1592286927505-1def25115558?w=1600"]'::jsonb, '["A17 Pro chip","Titanium frame","5x Telephoto","USB-C"]'::jsonb, 4.9, 1240, true),
  ('samsung-s24-ultra', 'Samsung Galaxy S24 Ultra', 'Galaxy AI. 200MP camera. S Pen.', 'Flagship Samsung with Galaxy AI, a 200MP camera and the built-in S Pen for productivity.', (SELECT id FROM cat WHERE slug='phones'), 'Samsung', 1650000, '["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=1600"]'::jsonb, '["Snapdragon 8 Gen 3","200MP camera","S Pen","Galaxy AI"]'::jsonb, 4.8, 980, true),
  ('tecno-camon-30', 'Tecno Camon 30 Pro', 'Premium camera. Naija price.', 'Vlogger-grade cameras, AMOLED display and a great-value flagship feel.', (SELECT id FROM cat WHERE slug='phones'), 'Tecno', 385000, '["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=1600"]'::jsonb, '["50MP Sony sensor","AMOLED 120Hz","70W charging"]'::jsonb, 4.5, 421, false),
  ('macbook-pro-14-m3', 'MacBook Pro 14" M3', 'M3 Pro. Liquid Retina XDR.', 'Apple''s pro laptop with M3 chips, all-day battery and a stunning Liquid Retina XDR display.', (SELECT id FROM cat WHERE slug='laptops'), 'Apple', 2950000, '["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1600"]'::jsonb, '["Apple M3 Pro","18GB RAM","512GB SSD","XDR display"]'::jsonb, 4.9, 612, true),
  ('hp-spectre-x360', 'HP Spectre x360 14', 'Premium 2-in-1 ultrabook', 'Convertible ultrabook with a stunning OLED display and Intel Core Ultra performance.', (SELECT id FROM cat WHERE slug='laptops'), 'HP', 1750000, '["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1600"]'::jsonb, '["Core Ultra 7","16GB RAM","1TB SSD","OLED 14"]'::jsonb, 4.7, 218, false),
  ('lenovo-thinkpad-x1', 'Lenovo ThinkPad X1 Carbon', 'The classic business laptop', 'Featherlight carbon-fibre chassis, legendary keyboard and rock-solid reliability.', (SELECT id FROM cat WHERE slug='laptops'), 'Lenovo', 1990000, '["https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=1600"]'::jsonb, '["Core i7","16GB RAM","512GB SSD","14 IPS"]'::jsonb, 4.8, 339, false),
  ('orange-culture-blazer', 'Orange Culture Tailored Blazer', 'Made in Nigeria, worn worldwide', 'Hand-tailored blazer from one of Nigeria''s most celebrated menswear designers.', (SELECT id FROM cat WHERE slug='fashion'), 'Orange Culture', 165000, '["https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=1600"]'::jsonb, '["Italian wool","Handmade in Lagos","Slim fit"]'::jsonb, 4.7, 86, true),
  ('lisa-folawiyo-dress', 'Lisa Folawiyo Print Dress', 'Statement Ankara couture', 'Hand-embellished Ankara dress from the iconic Lisa Folawiyo studio.', (SELECT id FROM cat WHERE slug='fashion'), 'Lisa Folawiyo', 285000, '["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1600"]'::jsonb, '["Hand-beaded","Ankara fabric","Made in Nigeria"]'::jsonb, 4.9, 142, true),
  ('vivendii-trousers', 'Vivendii Pleated Trousers', 'Streetwear meets tailoring', 'Statement pleated trousers from Lagos-based streetwear label Vivendii.', (SELECT id FROM cat WHERE slug='fashion'), 'Vivendii', 65000, '["https://images.unsplash.com/photo-1473966968600-fa801b3a2a55?w=1600"]'::jsonb, '["Heavyweight cotton","Wide-leg","Unisex"]'::jsonb, 4.5, 52, false)
) AS v(slug, name, short_description, description, category_id, brand, price, images, features, rating, review_count, is_featured);

-- AFFILIATE LINKS for products
INSERT INTO public.affiliate_links (listing_type, product_id, network, url, label, sort_order)
SELECT 'product', id, 'jumia', 'https://www.jumia.com.ng/?utm=socii&p=' || slug, 'Buy on Jumia', 1 FROM public.products;

INSERT INTO public.affiliate_links (listing_type, product_id, network, url, label, sort_order)
SELECT 'product', id, 'konga', 'https://www.konga.com/?utm=socii&p=' || slug, 'Buy on Konga', 2 FROM public.products;

INSERT INTO public.affiliate_links (listing_type, product_id, network, url, label, sort_order)
SELECT 'product', id, 'amazon', 'https://www.amazon.com/?tag=socii-20&k=' || slug, 'View on Amazon', 3
FROM public.products WHERE category_id IN (SELECT id FROM public.categories WHERE slug IN ('phones','laptops'));

-- Affiliate "Local" links for services (whatsapp deep link)
INSERT INTO public.affiliate_links (listing_type, service_id, network, url, label, sort_order)
SELECT 'service', id, 'local', 'https://wa.me/2348134619902?text=Hi%20I%20found%20' || replace(name, ' ', '%20') || '%20on%20Socii', 'Message on WhatsApp', 1
FROM public.services;

-- PROMOTIONS (2 active)
INSERT INTO public.promotions (listing_type, product_id, title, description, discount_label, starts_at, ends_at, is_active)
SELECT 'product', id, 'New-year flash sale', 'Limited-time savings via our partner', '15% OFF', now() - interval '1 day', now() + interval '14 days', true
FROM public.products WHERE slug = 'samsung-s24-ultra';

INSERT INTO public.promotions (listing_type, service_id, title, description, discount_label, starts_at, ends_at, is_active)
SELECT 'service', id, 'Weekend escape', 'Stay 2 nights, get the 3rd free', 'Free night', now() - interval '1 day', now() + interval '21 days', true
FROM public.services WHERE slug = 'le-meridien-uyo';
