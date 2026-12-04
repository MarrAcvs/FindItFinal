CREATE TABLE "objetos" (
	"id" text PRIMARY KEY,
	"nombre" text NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL,
	"categoria" text NOT NULL,
	"zona" text NOT NULL,
	"fecha" text NOT NULL,
	"foto_clave" text,
	"estado" text DEFAULT 'activo' NOT NULL,
	"usuario_id" text,
	"correo_usuario" text,
	"creado" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"token" text PRIMARY KEY,
	"usuario_id" text,
	"es_admin" boolean DEFAULT false NOT NULL,
	"creado" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" text PRIMARY KEY,
	"nombre" text NOT NULL,
	"correo" text NOT NULL UNIQUE,
	"password_hash" text NOT NULL,
	"creado" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "objetos" ADD CONSTRAINT "objetos_usuario_id_usuarios_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuario_id_usuarios_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE;