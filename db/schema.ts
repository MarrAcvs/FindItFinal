import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const usuarios = pgTable("usuarios", {
  id: text().primaryKey(),
  nombre: text().notNull(),
  correo: text().notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  creado: timestamp("creado").defaultNow().notNull(),
});

export const sesiones = pgTable("sesiones", {
  token: text().primaryKey(),
  usuarioId: text("usuario_id").references(() => usuarios.id, { onDelete: "cascade" }),
  esAdmin: boolean("es_admin").default(false).notNull(),
  creado: timestamp("creado").defaultNow().notNull(),
});

export const objetos = pgTable("objetos", {
  id: text().primaryKey(),
  nombre: text().notNull(),
  descripcion: text().notNull().default(""),
  categoria: text().notNull(),
  zona: text().notNull(),
  fecha: text().notNull(),
  fotoClave: text("foto_clave"),
  estado: text().notNull().default("activo"),
  usuarioId: text("usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
  correoUsuario: text("correo_usuario"),
  creado: timestamp("creado").defaultNow().notNull(),
});
