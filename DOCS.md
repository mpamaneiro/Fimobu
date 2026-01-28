
# PRD Fimobu: Finanzas 360°

## 1. Visión y Objetivos
Fimobu es una plataforma de gestión patrimonial que utiliza el rigor de la contabilidad de partida doble con la inteligencia de la IA generativa para ofrecer una visión 360° de la salud financiera del usuario.

## 2. Arquitectura Técnica
- **Frontend**: React 18+ con Tailwind CSS. Estructura de SPA con HashRouter.
- **Backend (Propuesto)**: Node.js (NestJS) para el API de transacciones y Python (FastAPI) para servicios de IA y procesamiento de datos masivos.
- **Base de Datos**: PostgreSQL para el Ledger (integridad ACID garantizada). Redis para caché de precios de activos en tiempo real.
- **AI Engine**: Google Gemini Pro para categorización, NLP y detección de anomalías.

## 3. Modelo de Datos (Esquema SQL Conceptual)
- `users`: (id, email, password_hash, preferences_json, base_currency)
- `accounts`: (id, user_id, type [ASSET|LIABILITY|INCOME|EXPENSE], name, balance, icon)
- `transactions`: (id, user_id, date, amount, description, from_account_id, to_account_id, category_id)
- `budgets`: (id, category_id, limit_amount, period, user_id)
- `investment_assets`: (id, user_id, ticker, quantity, cost_basis, asset_type)

## 4. Lógica de Ledger (Partida Doble)
Para garantizar la integridad matemática:
- **Gasto**: `DR Expense Account` / `CR Asset (Cash/Bank) Account`
- **Ingreso**: `DR Asset (Cash/Bank) Account` / `CR Income Account`
- **Transferencia**: `DR Dest Account` / `CR Source Account`
La suma de todos los balances debe ser 0.

## 5. Estrategia de IA
- **Categorización**: LLM analiza el string de la descripción y asigna la categoría más probable. Aprende de correcciones (Fine-tuning o RAG).
- **Asistente NLP**: Interfaz de chat que "entiende" el esquema de datos y responde preguntas complejas.
- **Anomalías**: Heurísticas + Modelos de detección para identificar suscripciones duplicadas o cargos inusuales.

## 6. Riesgos y Mitigaciones
- **Privacidad**: Todos los datos se cifran en reposo y tránsito. Integración con Gemini solo envía metadatos no identificables (anonimización de descripciones).
- **Exactitud IA**: El usuario siempre tiene la última palabra. Se presentan como "sugerencias" no como hechos definitivos.

## 7. Preguntas para el Usuario (Onboarding)
1. ¿Cuál es tu país y moneda principal para reportes?
2. ¿Deseas gestionar finanzas solo personales o compartidas con el hogar?
3. ¿Qué activos posees actualmente? (Acciones, Cripto, Inmuebles, Efectivo)
4. ¿Prefieres registro manual detallado o automatización máxima?
5. ¿Deseas habilitar el asistente de IA para análisis proactivo de gastos?
6. ¿Cuál es tu objetivo financiero principal hoy? (Ahorrar, Invertir, Salir de deudas)
7. ¿Cada cuánto tiempo deseas recibir alertas de presupuesto? (Diario, Semanal, Al superar 80%)
8. ¿Nivel de experiencia financiera? (Principiante, Intermedio, Avanzado)
