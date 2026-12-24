<div align="center">

# 🛡️ Retovix Admin (Owner Console)

**Platform Owner, Support & Finance Control Plane for Retovix — built with React 19, TypeScript, Vite 8, and Tailwind CSS v4 (Black & Red Theme).**

<p>
  <img src="https://img.shields.io/badge/React-19.3-DC2626?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-09090B?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-DC2626?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-8.4-09090B?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
</p>

<p>
  <a href="#-planned-capabilities">Capabilities</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-retovix-ecosystem">Retovix Ecosystem</a>
</p>

</div>

---

## 🎯 Planned Capabilities

> **Current state:** Initial Vite + React 19 + Tailwind CSS v4 project scaffold (`docs/PROGRESS.md`). Control-plane screens are scheduled across Milestones `M2–M5`.

| Area | Planned Features |
| :--- | :--- |
| **Dedicated Admin Auth** | Separate `platform_admins` accounts, mandatory 2FA, separate signing key (`JWT_ADMIN_KEY`), deployed behind Cloudflare Access. |
| **Platform Overview** | Active/new/suspended/failed tenants, "Sales processed by tenants" grouped by currency, and Needs Attention queue (failed setups, failing SMTP, migrations behind, trials ending, 70%/90% capacity alerts). |
| **Tenant Lifecycle** | Searchable tenant directory, manual tenant creation + owner invite, approval queue, suspend/reactivate with reason, archive/restore, and two-admin permanent deletion. |
| **Complete Tenant & Platform Reports** | Pre-aggregated from `tenant_daily_stats`: sales, COGS, gross profit, operating result, stock, branches, staff, plan usage, SMTP health, and tech status with PDF/Excel/CSV exports. |
| **Logged Read-Only Support Access** | Time-limited (default 30 min) read-only inspection with reason/ticket entry, owner notification, active banner, and dual audit logging. |
| **Operations & Config** | Background jobs, schema migrations, email health, cluster capacity, global user lookup, business type templates, plans, and platform audit logs. |

---

## 🛠️ Quick Start

> **Prerequisites:** Node.js `20.19+` and npm `10+`.

```bash
# Clone the repository
git clone https://github.com/Niralyx/retovix-admin.git
cd retovix-admin

# Install dependencies
npm install

# Start development server
npm run dev
```

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run verify` | Run project verification checks (`typecheck`, `lint`, `test`, standards scan) |
| `npm run typecheck` | Run TypeScript type checker (`tsc --noEmit`) |
| `npm run lint` | Run ESLint static & accessibility checks |
| `npm test` | Run Vitest suite |
| `npm run build` | Type-check and build production bundle into `dist/` |

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── pages/           # HomePage (initial scaffold)
│   └── router/          # Router configuration
├── config/              # app.config, routes
├── constants/           # ui-text
├── lib/                 # cn helper
├── styles/              # Tailwind CSS v4 Black & Red theme tokens & base styles
└── main.tsx
```

---

## 🧩 Retovix Ecosystem

| Project | Role | Repository |
| :--- | :--- | :--- |
| **Retovix Admin** | Platform Owner Console for tenant lifecycle, reports & operations | [Niralyx/retovix-admin](https://github.com/Niralyx/retovix-admin) |
| **Retovix Web** | Multi-tenant shop, POS, inventory, purchasing & branch application | [Niralyx/retovix-web](https://github.com/Niralyx/retovix-web) |
| **Retovix API & Worker** | NestJS + Mongoose multi-tenant backend & MongoDB job worker | [Niralyx/retovix-api](https://github.com/Niralyx/retovix-api) |
| **Retovix Project Flow** | Interactive architecture blueprint, flow diagrams, UI inventory & user guide | [Niralyx/retovix-project-flow](https://github.com/Niralyx/retovix-project-flow) |

---

<div align="center">

Built by [Niralyx](https://github.com/Niralyx) — React 19, TypeScript & Tailwind CSS v4

</div>
