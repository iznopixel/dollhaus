# Dollhaus

A digital dollhouse for grown-ups. React, TypeScript, Three.js, Zustand and Xano.

## Run

`npm install` then `npm run dev`. Copy `.env.example` to `.env.local` and set both Xano API group URLs (without trailing slash). If neither is set, use the isolated fictional demo. Authentication is required for all remote projects; the demo is in-memory and cannot access remote resources. Tokens are kept in memory, so reload requires sign-in.

## Editor

Select a level, add rooms, furniture or rugs, click surfaces to change colors, edit object positions and dimensions, use undo/redo, orbit or switch to plan view. Export scene JSON or import a scene document. Autosave uses the expected revision and stops on conflict. Export unsaved work before reloading.

## Status

Initial frontend foundation, pending live Xano integration and browser testing. No real house data, identifiers or photos are included. Do not commit private exports, credentials or property assets. The basic renderer uses primitive furniture, solid walls and room polygons; doors, stairs, textures and advanced geometry are planned.
