# Sabiduría Bíblica — Sistema de Juegos Educativos Bíblicos

Plataforma **EdTech** gamificada, bilingüe (**ES / EN**) y 100% gratuita para aprender la Biblia jugando. Construida con **Next.js (App Router + TypeScript)**, **Tailwind CSS**, **Drizzle ORM** y **Neon PostgreSQL Serverless**, desplegada en **Vercel**.

## Características principales

- **6 modalidades de juego:**
  1. Trivia bíblica (opción múltiple)
  2. Completa el versículo (dominio público: RVR1909 ES / KJV EN)
  3. Adivina el personaje con pistas progresivas
  4. Línea de tiempo (orden cronológico)
  5. Memoria / Parejas
  6. Verdadero o Falso con explicación didáctica
- **Rutas de aprendizaje progresivas y categorías** (Pentateuco, Evangelios, Personajes, Salmos y Proverbios, Historia).
- **Gamificación:** XP, niveles, rachas diarias, modo práctica sin perder corazones, insignias y tabla de clasificación (solo alias y avatar, cero PII).
- **Accesibilidad:** Modo Día/Noche persistente, lectura en voz alta (*Web Speech API*), efectos suaves opcionales (*Web Audio API*), ajuste de tamaño de fuente y respeto a `prefers-reduced-motion`.
- **Seguridad (OWASP Top 10):** Validación determinista en servidor (las respuestas correctas **nunca** se envían al navegador antes de responder), validación Zod, cookies `HttpOnly`/`Secure`/`SameSite=Lax`, RBAC en endpoints CMS y cabeceras HTTP endurecidas.

## Desarrollo local

```bash
npm install
cp .env.example .env.local
# Configura DATABASE_URL y DIRECT_URL de Neon (opcional: sin DB funciona en modo demo con seed en memoria)
npm run db:push
npm run db:seed
npm run dev
```

## Pruebas y verificación

```bash
npm run type-check
npm test
npm run build
```

## Despliegue en Vercel + Neon

1. Conecta el repositorio en Vercel o ejecuta `vercel --prod`.
2. Agrega `DATABASE_URL`, `DIRECT_URL` y `SESSION_SECRET` en **Environment Variables** de Vercel.
3. Ejecuta `npm run db:push && npm run db:seed` contra tu instancia de Neon.
