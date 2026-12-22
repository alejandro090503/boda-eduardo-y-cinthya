"""Arma index.html. La confirmación se toma del panel Celestial (_src/rsvp.js) y el bloque ELYSIUM FECHA LÍMITE (_src/limite.js)."""
import os
B=os.path.dirname(os.path.abspath(__file__)); r=lambda f:open(os.path.join(B,f),encoding='utf-8-sig').read()
U='https://boda-eduardo-y-cinthya.vercel.app'; T='Eduardo & Cinthya · 16 de octubre de 2027'; D='Nos casamos el sábado 16 de octubre de 2027 — Abre tu invitación'
h=f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{T}</title><meta name="description" content="{D}"><meta name="theme-color" content="#220C0E">
<meta property="og:type" content="website"><meta property="og:title" content="{T}"><meta property="og:description" content="{D}"><meta property="og:image" content="{U}/og-image.jpg?v=oleo"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="es_MX"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{U}/og-image.jpg?v=oleo">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet">
<style>
{r('estilo.css')}</style></head><body>
{r('cuerpo.html')}<script>
{r('app.js')}</script>
<script>
{r('rsvp.js')}</script>
<!-- ELYSIUM FECHA LÍMITE v1 -->
<script>window.ELY_LIMITE={{url:'{U}',base:null,tz:'America/Mexico_City',viejas:[['de la fecha que compartiremos contigo','del {{d}} de {{mes}} de {{a}}']]}};</script>
<script>
{r('limite.js')}</script>
</body></html>
'''
open(os.path.join(B,'..','index.html'),'w',encoding='utf8',newline='\n').write(h); print(len(h))
