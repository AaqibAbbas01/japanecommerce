ALTER TABLE "banners"
ADD COLUMN IF NOT EXISTS "page_path" varchar(191) NOT NULL DEFAULT '*';
