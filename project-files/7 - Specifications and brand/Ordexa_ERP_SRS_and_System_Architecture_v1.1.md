# ORDEXA ERP
## Software Requirements Specification (SRS) and System Architecture

**Document status:** Product baseline / draft for engineering review  
**Version:** 1.1 (simplified role model: Administrator and Staff with granular permissions)  
**Date:** 16 November 2026  
**Product:** Ordexa ERP  
**Document type:** Software Requirements Specification, logical architecture, module specifications, and acceptance baseline

---

## Document purpose

This document defines the product vision, scope, users, functional and non-functional requirements, system architecture, data model, integrations, AI architecture, workflows, security controls, and verification criteria for **Ordexa ERP**.

Ordexa is intended to be a Pakistan-first ERP platform for wholesale distributors and retail-oriented businesses. A central product differentiator is its ability to understand informal business communication—particularly WhatsApp orders written in Urdu, Roman Urdu, English, or mixed language—and convert it into structured, verifiable business workflows.

This document is a product-level specification. It is not a claim that every described module has already been implemented. Requirements are classified by priority and release intent so that the team can distinguish the initial deployable product from later capabilities.

## How to read this document

- **MUST** indicates a mandatory requirement for the stated release scope.
- **SHOULD** indicates a strongly recommended requirement that may be deferred with a documented reason.
- **MAY** indicates an optional capability.
- **P0** means foundational / release-blocking.
- **P1** means important for a usable commercial product.
- **P2** means an extension or later-stage capability.
- **TBD** means a business or technical decision remains open and must be confirmed before implementation.

The attached OrderWise architecture is treated as a reference design for the AI order-exception subsystem. Its assignment-specific constraints—such as SQLite fixtures, CLI-first implementation, synthetic data, and a single narrow workflow—are not automatically treated as constraints for the full Ordexa product.

---

# 1. Executive Summary

## 1.1 Product overview

Ordexa ERP is a modular business management platform designed to help distributors and retailers manage daily operations through one connected system. It combines conventional ERP capabilities with an AI intelligence layer that can interpret unstructured business communication and assist users in completing operational tasks.

The initial commercial problem is especially visible in wholesale distribution. Retailers commonly send orders through WhatsApp messages, voice notes, or informal text. Messages may contain spelling variations, local product nicknames, incomplete quantities, mixed languages, or shorthand understood only by a particular customer and distributor. Employees must manually interpret these messages, identify the intended catalogue items, verify stock and pricing, check customer credit, and enter the order into an ERP or spreadsheet.

Ordexa aims to reduce this repetitive manual work without removing business controls. AI prepares structured information and recommendations; deterministic ERP services validate facts and enforce business rules; authorized staff approve consequential actions.

Ordexa is not intended to be only a WhatsApp chatbot or an AI order parser. It is the operational system in which customer, supplier, catalogue, inventory, purchasing, sales, finance, and reporting data are maintained and connected.

## 1.2 Product vision

**Make everyday business operations easier to manage by connecting structured ERP workflows with an AI layer that understands how businesses actually communicate.**

## 1.3 Core value proposition

1. Receive business requests in natural, informal language.
2. Convert those requests into structured business records.
3. Resolve product and customer references using business data and approved context.
4. Validate proposed actions against current stock, pricing, credit, and permissions.
5. Keep humans in control of high-impact decisions.
6. Preserve operational context so approved corrections improve future processing.
7. Maintain one consistent source of truth for transactions and business reporting.

## 1.4 Product pillars

| Pillar | Description |
|---|---|
| ERP foundation | Master data, sales, purchasing, inventory, finance, customers, suppliers, and reporting |
| AI-assisted operations | Natural-language understanding, product resolution, exception handling, recommendations, and workflow assistance |
| Persistent business context | Approved aliases, preferences, corrections, prior exception outcomes, and scoped operational memory |
| Controlled automation | Tool permissions, deterministic validations, human approvals, idempotent actions, and audit trails |
| Integration-first design | WhatsApp and other channels connected through explicit adapters and APIs |
| Pakistan-first usability | PKR, configurable local tax settings, local business workflows, multilingual inputs, and timezone-aware records |

## 1.5 Product boundaries

Ordexa owns the complete business workflow and its authoritative records. External communication platforms are channels, not the system of record. AI models are reasoning and interpretation services, not authoritative databases or permission systems.

A successful AI interpretation is not automatically a completed transaction. For example, understanding a WhatsApp order may create a proposed sales order; the ERP must still validate the customer, product, unit, price, stock, credit policy, and approval requirements.

---

# 2. Product Context and Relationship to OrderWise

## 2.1 Relationship between Ordexa and OrderWise

OrderWise is a separate focused project that explores the AI solution architecture for recurring wholesale-order exceptions. It is a reference implementation and design input for one subsystem of Ordexa.

| Concern | OrderWise reference project | Ordexa ERP |
|---|---|---|
| Primary purpose | Resolve exceptions in incoming wholesale orders | Manage the distributor's broader business operations |
| Scope | Narrow order workflow | End-to-end ERP platform |
| Coordinator | Single coordinator with tool modules | AI orchestration service coordinating multiple domain workflows |
| Data | Local fixtures and SQLite in its prototype | Central operational database and domain services |
| Memory | Versioned aliases, corrections, episodes, checkpoints | Tenant/customer/product-scoped operational memory integrated with ERP records |
| Order output | Reviewable local draft | ERP sales order, subject to validations and authorization |
| Integrations | Local files / prototype interfaces | WhatsApp, ERP APIs, accounting/payment and other approved integrations |
| Users | Order-entry operator | Administrators and Staff members whose access is defined by granular permissions (sales, procurement, warehouse, finance, reporting) |

## 2.2 OrderWise architecture elements to carry forward

The following design principles should be retained in Ordexa's AI layer:

- Evidence before assertion.
- LLM flexibility for interpretation and planning; deterministic code for business invariants.
- A bounded tool registry rather than unrestricted model access.
- Persistent memory as structured, versioned state rather than an unfiltered chat transcript.
- Customer and tenant isolation for memory retrieval.
- Human approval at consequential business boundaries.
- Explicit uncertainty and clarification when evidence is insufficient.
- Auditable decisions with evidence references.
- Idempotent writes and safe retry behavior.
- Corrections supersede old approved facts without erasing history.
- Untrusted source text cannot modify system permissions or policies.

## 2.3 What must be expanded for Ordexa

Ordexa must additionally provide the full ERP capabilities that OrderWise deliberately excludes:

- Organization, branches, warehouses, users, roles, and permissions.
- Customer and supplier relationship records.
- Product catalogue, variants, units, packaging, categories, and pricing.
- Sales quotations, orders, fulfilment, invoices, returns, and customer balances.
- Purchase requests, purchase orders, goods receiving, supplier invoices, and payables.
- Inventory ledger, transfers, adjustments, reservations, batches, and expiry where applicable.
- Cash, bank, receipts, payments, expenses, and accounting integration or accounting functions.
- Dashboards, operational reports, exports, and audit history.
- Configuration, integrations, backups, and tenant administration.

## 2.4 Architectural principle

**OrderWise is a workflow pattern inside Ordexa, not the overall Ordexa architecture.**

Ordexa should reuse the proven OrderWise concepts while placing them behind stable domain services and ERP APIs. The ERP must remain functional if an LLM provider or WhatsApp integration is temporarily unavailable.

---

# 3. Goals, Objectives, and Success Measures

## 3.1 Business goals

- Reduce manual effort in receiving and entering customer orders.
- Reduce errors caused by ambiguous product names, quantities, units, and pricing.
- Improve visibility of inventory, receivables, payables, and order status.
- Give distributors a consistent record of customer activity and order history.
- Make business workflows configurable without requiring a custom software build for every distributor.
- Provide a path from a focused order-processing MVP to a broader ERP platform.

## 3.2 Product objectives

1. Maintain reliable master data for products, customers, suppliers, warehouses, and users.
2. Support end-to-end sales and purchasing workflows.
3. Maintain stock quantities through traceable inventory transactions.
4. Support customer credit limits and account status controls.
5. Accept structured and unstructured order inputs.
6. Convert AI interpretations into validated ERP drafts.
7. Store approved business corrections and retrieve them in relevant future workflows.
8. Provide role-appropriate dashboards and reports.
9. Expose APIs and integration boundaries for future channels and external services.

## 3.3 Success measures

The following are proposed product metrics. Targets must be set after baseline measurement with pilot distributors.

| Metric | Definition | Measurement approach |
|---|---|---|
| Order capture time | Time from receipt of order to a validated ERP draft | Median and 90th percentile |
| Manual correction rate | Percentage of AI-prepared order lines edited by staff | Approved draft vs original extraction |
| Product resolution rate | Percentage of product phrases resolved without clarification | Resolved phrases / total phrases |
| Order-entry error rate | Incorrect product, unit, quantity, or price per reviewed order | QA sample and correction records |
| Stock accuracy | Difference between system stock and verified physical stock | Stock count reconciliation |
| Credit-control compliance | Orders correctly flagged under configured credit policy | Audit of blocked/held orders |
| Workflow completion | Percentage of initiated workflows reaching an accepted terminal state | Workflow event records |
| AI safety | Unauthorized or unapproved consequential actions | Must remain zero in acceptance tests |
| System availability | Availability of core ERP functions | Service monitoring |
| User adoption | Active users and completed transactions | Product analytics with privacy controls |

No performance or accuracy claim should be published until supported by pilot measurements.

---

# 4. Scope

## 4.1 In-scope product capabilities

### ERP foundation
- Tenant/business registration and configuration.
- Branch and warehouse management.
- User authentication, role-based access control, and audit.
- Customer, supplier, product, category, unit, and price master data.
- Sales and purchasing workflows.
- Inventory and stock ledger.
- Invoicing, receipts, payments, and account balances.
- Basic financial summaries and reporting.
- Import/export and integration interfaces.

### AI-powered operations
- Text-based order intake.
- Urdu, Roman Urdu, English, and mixed-language text interpretation, subject to validation.
- Customer and product candidate resolution.
- Customer-specific product aliases and approved phrase mappings.
- Quantity and unit extraction.
- Missing-information detection and clarification.
- Inventory, pricing, and credit checks through ERP tools.
- Draft sales order preparation.
- Exception classification and operator review.
- Versioned persistent operational memory.
- Decision traces and evidence references.

### Integrations
- WhatsApp Business Platform integration through an approved provider/API.
- Email or file-based import as a possible secondary intake channel.
- Payment/bank integrations only where separately approved and supported.
- External accounting, logistics, or point-of-sale integration through adapters where required.

## 4.2 Out of scope for the initial release

Unless explicitly approved in a release plan, the following are not initial-release commitments:

- Autonomous submission of orders without configured authorization.
- Autonomous changes to customer credit limits or financial balances.
- Autonomous payments, refunds, or bank transfers.
- Full payroll and human-resource management.
- Full manufacturing resource planning (MRP), production scheduling, and bill of materials.
- Advanced route optimization and fleet telematics.
- A native mobile application.
- Voice-call transcription and voice ordering.
- Predictive demand forecasting and automated replenishment as authoritative actions.
- Multi-agent autonomous collaboration without clear need and controls.
- Legal, tax, or pharmaceutical advice.
- Guaranteed compatibility with every third-party ERP, POS, or messaging provider.

These may be added as later modules after the core ERP data model and transaction workflows are stable.

## 4.3 Release framing

| Release | Scope intent |
|---|---|
| MVP / Pilot | Tenant setup, users, master data, sales order intake, AI order assistant, inventory, customer credit checks, draft/approval, basic invoicing and reporting |
| Release 1 | Procurement, goods receiving, supplier management, returns, payments/receipts, richer reports, multi-warehouse operations |
| Release 2 | Advanced accounting, forecasting, replenishment, deeper integrations, automation rules, expanded analytics |
| Later | HR/payroll, manufacturing, logistics optimization, mobile apps, advanced AI capabilities |

The release boundaries are proposed planning guidance, not a claim that the product currently implements these features.

---

# 5. Stakeholders, User Classes, and Operating Environment

## 5.1 Stakeholders

| Stakeholder | Interest |
|---|---|
| Business owner / distributor owner | Overall operations, profitability, cash flow, stock, and access control. Holds tenant ownership and normally the Administrator role |
| Tenant Administrator | Tenant configuration, user access, permission assignment, integrations, and approvals |
| Staff member | Fast, accurate execution of assigned work (sales, warehouse, procurement, finance, reporting) within granted permissions |
| Retail customer | Correct order fulfilment, invoice, and account visibility |
| Supplier | Purchase order and payment coordination |
| Ordexa support / platform operator | Platform-level support subject to tenant privacy boundaries |

## 5.2 User classes

### Administrator (tenant role)
Has full control over the tenant: users, permission assignments, business settings, branches, warehouses, products, inventory, sales, procurement, finance, reports, and approved integrations. The person who creates the organization is recorded as the tenant **owner** and is automatically assigned the Administrator role. Ownership is a tenant-level relationship, not a separate permission role. A tenant MUST always retain at least one active Administrator, and the owner's Administrator access cannot be removed except through an explicit ownership transfer.

### Staff (tenant role)
Has no access by default beyond basic authentication and their own profile. An Administrator grants permissions to each Staff member individually or through reusable **permission presets**. Permissions are grouped by module (sales, inventory, procurement, finance, reports). Typical staff profiles are configurations of permissions, not separate roles:

| Typical profile | Example permissions granted |
|---|---|
| Sales staff | `customer.view`, `customer.create`, `sales_order.create`, `sales_order.view`, `product.view`, `inventory.view` |
| Warehouse staff | `inventory.view`, `inventory.receive`, `inventory.transfer`, `dispatch.process` |
| Procurement staff | `supplier.manage`, `purchase_order.create`, `goods_receipt.create`, `inventory.view` |
| Finance staff | `invoice.view`, `invoice.post`, `payment.record`, `finance.view`, `reports.view` |
| Multi-function staff | Any combination of the above, for example sales plus warehouse |
| Read-only staff | `*.view` permissions only; no create, update, approve, or post permissions |

Manager-style, auditor-style, and read-only access are likewise achieved through permission assignment (including `*.approve` and `audit.view`) rather than additional roles.

### Platform Administrator
Can operate the Ordexa platform infrastructure. Platform-level access must not imply unrestricted access to tenant business data.

## 5.3 Operating environment

- Web-based application, usable on current desktop and mobile browsers.
- Backend API accessible over HTTPS.
- Relational database as the authoritative operational store.
- Background workers for asynchronous jobs and integration events.
- Object storage for documents and attachments.
- External LLM provider or deployable model adapter.
- WhatsApp Business integration through a supported business API/provider.
- Deployment may begin on a managed cloud environment and evolve as scale and customer requirements become clearer.

---

# 6. Overall System Architecture

## 6.1 Architecture style

Ordexa SHOULD begin as a **modular monolith with clear domain boundaries**, supported by background workers and external integration adapters. This approach keeps early deployment and development manageable while preserving the option to extract high-load or independently scaled modules into services later.

The system SHOULD NOT begin as a large collection of microservices unless operational scale, team size, or integration constraints justify that complexity.

The architecture separates:
1. Presentation and channel interfaces.
2. Application/API orchestration.
3. Domain modules and business rules.
4. AI orchestration and memory.
5. Persistence and event processing.
6. External integration adapters.
7. Security, observability, and audit controls.

## 6.2 Logical architecture

```mermaid
flowchart TB
    subgraph Channels["User and Communication Channels"]
        WEB["Ordexa Web Application"]
        WA["WhatsApp Business Channel"]
        IMPORT["CSV / Excel / API Import"]
        EXT["External Systems"]
    end

    subgraph Edge["Edge and Application Access"]
        WAF["HTTPS / Reverse Proxy / WAF"]
        AUTH["Authentication and Session Layer"]
        API["API Gateway / Backend Entry"]
        WEBHOOK["Webhook Receiver"]
    end

    subgraph App["Ordexa Application - Modular Domain Layer"]
        ORG["Tenant, Branch and User Management"]
        CRM["Customer and Supplier Management"]
        CATALOG["Product Catalogue and Pricing"]
        SALES["Sales and Order Management"]
        PURCHASE["Procurement and Purchasing"]
        INVENTORY["Inventory and Warehouse"]
        FINANCE["Invoicing, Receipts and Payments"]
        REPORTS["Reporting and Analytics"]
        DOCS["Document Management"]
        WORKFLOW["Workflow and Approval Engine"]
    end

    subgraph AI["Ordexa AI Intelligence Layer"]
        INTAKE["Message Intake and Normalization"]
        PARSER["Order Understanding / Extraction"]
        COORD["AI Coordinator"]
        TOOLS["Typed ERP Tool Registry"]
        RESOLVER["Customer and Product Resolver"]
        MEMORY["Persistent Operational Memory"]
        POLICY["Deterministic Validation and Policy"]
        TRACE["Evidence and Decision Trace"]
    end

    subgraph Async["Asynchronous Processing"]
        QUEUE["Job Queue / Event Bus"]
        WORKERS["Background Workers"]
        OUTBOX["Transactional Outbox"]
    end

    subgraph Data["Authoritative Data and Storage"]
        DB[("Relational ERP Database")]
        OBJ[("Object / Document Storage")]
        CACHE[("Cache / Short-lived State")]
        AUDIT[("Audit and Event Records")]
    end

    subgraph Providers["External Providers"]
        LLM["LLM Provider Adapter"]
        WHATSAPP["WhatsApp Business API"]
        MSG["Email / Notification Provider"]
        PAY["Payment / Banking Provider"]
    end

    WEB --> WAF
    WAF --> AUTH --> API
    WA --> WEBHOOK --> API
    IMPORT --> API
    EXT <--> API

    API --> ORG
    API --> CRM
    API --> CATALOG
    API --> SALES
    API --> PURCHASE
    API --> INVENTORY
    API --> FINANCE
    API --> REPORTS
    API --> DOCS
    API --> WORKFLOW

    API --> INTAKE
    INTAKE --> PARSER --> COORD
    COORD <--> TOOLS
    TOOLS <--> CRM
    TOOLS <--> CATALOG
    TOOLS <--> SALES
    TOOLS <--> INVENTORY
    TOOLS <--> FINANCE
    TOOLS <--> WORKFLOW
    COORD <--> RESOLVER
    COORD <--> MEMORY
    COORD --> POLICY
    COORD --> TRACE
    LLM <--> COORD

    API --> QUEUE
    WEBHOOK --> QUEUE
    QUEUE --> WORKERS
    WORKERS --> OUTBOX
    OUTBOX --> WHATSAPP
    OUTBOX --> MSG
    OUTBOX --> PAY

    ORG --> DB
    CRM --> DB
    CATALOG --> DB
    SALES --> DB
    PURCHASE --> DB
    INVENTORY --> DB
    FINANCE --> DB
    MEMORY --> DB
    TRACE --> AUDIT
    WORKFLOW --> DB
    DOCS --> OBJ
    API --> CACHE
    WORKERS --> DB
```

## 6.3 Architectural rules

1. The relational ERP database is the authoritative source for operational transactions.
2. AI-generated content is a proposal until validated and accepted by the appropriate workflow.
3. Domain services own their business rules and state transitions.
4. The AI coordinator accesses ERP information through typed, permission-checked tools.
5. The LLM must not connect directly to the production database.
6. The LLM must not construct arbitrary SQL or execute arbitrary code.
7. All consequential writes must pass through domain services and authorization checks.
8. External integrations must be isolated behind adapters.
9. Long-running work must use asynchronous jobs where appropriate.
10. Audit records must connect user actions, AI recommendations, approvals, and resulting transactions.
11. Every business record must be tenant-scoped.
12. A failure in AI or messaging must not corrupt or prevent core manual ERP workflows.

## 6.4 Suggested deployment view

```mermaid
flowchart LR
    BROWSER["Browser / User Device"] --> CDN["CDN / WAF"]
    CDN --> FRONT["Frontend Hosting"]
    FRONT --> API["Backend Application"]
    API --> PG[("PostgreSQL")]
    API --> REDIS[("Redis / Cache")]
    API --> QUEUE["Queue"]
    API --> STORE[("Object Storage")]
    QUEUE --> WORKER["Background Worker"]
    WORKER --> PG
    WORKER --> LLM["LLM Provider"]
    WORKER --> WA["WhatsApp API"]
    WORKER --> EMAIL["Notification Provider"]
    API --> OBS["Logs / Metrics / Traces"]
    WORKER --> OBS
```

This is a logical deployment target. The final cloud provider, regions, redundancy topology, and hosting costs remain implementation decisions.

---

# 7. Core Domain Modules

## 7.1 Tenant, Organization, Branch, and Warehouse Management

**Purpose:** Represent each customer business and its operational structure.

### Functional requirements

- **ORG-001 (P0):** The system MUST support multiple independent business tenants.
- **ORG-002 (P0):** Every tenant-owned record MUST carry a tenant identifier or be reachable only through a tenant-scoped parent.
- **ORG-003 (P0):** A tenant administrator MUST be able to configure business name, contact details, timezone, default currency, and business preferences.
- **ORG-004 (P1):** A tenant MAY define multiple branches and warehouses.
- **ORG-005 (P1):** The system MUST support branch- and warehouse-scoped permissions.
- **ORG-006 (P1):** Tenant configuration MUST support configurable invoice numbering, document prefixes, and operational settings.
- **ORG-007 (P0):** A user from one tenant MUST NOT access another tenant's records through UI, API, AI tools, exports, or background jobs.

### Main records
`Tenant`, `Branch`, `Warehouse`, `BusinessSetting`, `DocumentSequence`.

## 7.2 Identity, Users, Roles, and Permissions

**Purpose:** Authenticate users and enforce access to data and actions.

### Functional requirements

- **IAM-001 (P0):** Users MUST authenticate before accessing protected ERP functions.
- **IAM-002 (P0):** The system MUST support role-based access control (RBAC) with exactly two built-in tenant roles in the MVP: **Administrator** and **Staff**.
- **IAM-003 (P0):** Permissions MUST be defined at action/resource level (`<resource>.<action>`), such as `sales_order.create`, `sales_order.approve`, and `inventory.adjust`. Authorization checks MUST be made against permissions, never against role names alone.
- **IAM-004 (P1):** Access MAY be restricted by tenant, branch, warehouse, or assigned customer portfolio.
- **IAM-005 (P0):** Sensitive actions MUST require explicit authorization.
- **IAM-006 (P1):** The system SHOULD support multi-factor authentication for privileged users.
- **IAM-007 (P0):** User creation, deactivation, role changes, and privileged actions MUST be audited.
- **IAM-008 (P0):** AI tool calls MUST execute under a defined service identity and the initiating user's authorization context; the model itself is not an identity.
- **IAM-009 (P0):** The Administrator role MUST implicitly hold all tenant permissions. The Staff role MUST hold only the permissions explicitly granted by an Administrator.
- **IAM-010 (P0):** An Administrator MUST be able to grant and revoke individual permissions for each Staff member, with module-level access (sales, inventory, procurement, finance, reports) as the primary grouping.
- **IAM-011 (P1):** An Administrator SHOULD be able to save reusable permission presets (for example "Sales staff") and apply them to Staff members. Presets are a convenience and MUST NOT be treated as roles.
- **IAM-012 (P0):** Tenant ownership MUST be stored as a tenant-level relationship (`Tenant.owner_user_id`), separate from role and permission assignment. The tenant creator becomes the owner and is assigned the Administrator role.
- **IAM-013 (P0):** Permission changes MUST take effect on the user's next request (or session refresh) and MUST be audited with actor, target user, permissions added/removed, and timestamp.
- **IAM-014 (P0):** The system MUST prevent removal or deactivation of the last active Administrator of a tenant.
- **IAM-015 (P2):** Custom role creation is a future enhancement and is out of scope for the MVP. The data model MUST NOT prevent introducing custom roles later.

### Role model for the MVP

| Concept | Definition |
|---|---|
| Role | One of **Administrator** or **Staff**, assigned per user per tenant |
| Permission | An atomic action on a resource, such as `sales_order.create` or `finance.view` |
| User permission assignment | The set of permissions granted to a specific Staff member |
| Tenant ownership | The user who created the tenant; stored on the tenant, independent of role |

### Permission catalog (initial, by module)

| Module | Permissions |
|---|---|
| Administration | `user.manage`, `permission.assign`, `settings.configure`, `integration.configure` |
| Customers | `customer.view`, `customer.create`, `customer.update`, `customer.credit_limit.change` |
| Products and pricing | `product.view`, `product.manage`, `price.view`, `price.override` |
| Sales | `sales_order.view`, `sales_order.create`, `sales_order.approve`, `sales_order.cancel`, `ai_alias.approve` |
| Inventory | `inventory.view`, `inventory.receive`, `inventory.transfer`, `inventory.adjust`, `dispatch.process` |
| Procurement | `supplier.manage`, `purchase_order.view`, `purchase_order.create`, `purchase_order.approve`, `goods_receipt.create` |
| Finance | `finance.view`, `invoice.view`, `invoice.post`, `payment.record`, `expense.record`, `finance.write_off` |
| Reports and audit | `reports.view`, `audit.view` |

`user.manage`, `permission.assign`, `settings.configure`, and `integration.configure` are Administrator-only and MUST NOT be grantable to Staff in the MVP.

### Initial roles
Administrator and Staff only. The earlier multi-role template list (Owner, General Manager, Sales Manager, Sales Operator, Warehouse Manager, Warehouse Operator, Procurement Officer, Finance Officer, Auditor, Read-only User) is intentionally not part of the MVP. Equivalent access is provided through Staff permission assignment and optional permission presets. Custom roles are a future enhancement.

## 7.3 Customer Relationship Management

**Purpose:** Maintain customer identity, contact details, commercial terms, order history, and receivable context.

### Functional requirements

- **CRM-C-001 (P0):** Authorized users MUST be able to create, view, update, deactivate, and search customer records.
- **CRM-C-002 (P0):** Customer records MUST support a unique tenant-scoped customer code.
- **CRM-C-003 (P1):** Customer records SHOULD support multiple contact persons and communication channels.
- **CRM-C-004 (P1):** Customer records SHOULD support billing and delivery addresses.
- **CRM-C-005 (P0):** Customer records MUST support active/inactive status.
- **CRM-C-006 (P1):** Customer records SHOULD support assigned sales representative, branch, price list, payment terms, and credit limit.
- **CRM-C-007 (P0):** The system MUST maintain customer transaction history and current account balance based on posted financial transactions.
- **CRM-C-008 (P1):** The system SHOULD support customer tags, notes, and internal activity history.
- **CRM-C-009 (P0):** Customer-specific aliases and AI memory MUST be scoped to the correct tenant and customer.
- **CRM-C-010 (P1):** Potential duplicate customers SHOULD be identified using configurable matching rules; merging must be controlled and audited.

### Customer record fields

Customer ID, tenant ID, customer code, legal/display name, contacts, phone numbers, WhatsApp number, email, billing address, delivery addresses, tax identifiers where applicable, assigned branch, assigned representative, price list, payment terms, credit limit, status, created/updated metadata.

## 7.4 Supplier Management

**Purpose:** Maintain vendor information and purchasing relationships.

### Functional requirements

- **CRM-S-001 (P1):** Authorized users MUST be able to maintain supplier records.
- **CRM-S-002 (P1):** Supplier records SHOULD include contact persons, addresses, payment terms, lead times, and tax information where relevant.
- **CRM-S-003 (P1):** The system MUST associate purchase orders, goods receipts, supplier invoices, and payments with suppliers.
- **CRM-S-004 (P1):** Supplier status and transaction history MUST be visible to authorized users.
- **CRM-S-005 (P2):** Supplier performance metrics MAY include delivery timeliness, price variance, and fulfilment rate.

## 7.5 Product Catalogue and Master Data

**Purpose:** Provide a consistent catalogue used by sales, purchasing, inventory, AI resolution, and reporting.

### Functional requirements

- **CAT-001 (P0):** Authorized users MUST be able to create, update, deactivate, and search products.
- **CAT-002 (P0):** Each product MUST have a stable tenant-scoped product identifier/code.
- **CAT-003 (P0):** Product records MUST support canonical name, description, category, brand where applicable, status, and base unit.
- **CAT-004 (P1):** Products SHOULD support variants and attributes such as size, strength, model, colour, or packaging.
- **CAT-005 (P0):** Products MUST support units of measure and configured conversions where applicable.
- **CAT-006 (P1):** Products SHOULD support barcodes and alternate codes.
- **CAT-007 (P1):** Products SHOULD support purchase and sales units that differ, provided conversion rules are explicit.
- **CAT-008 (P1):** Products MAY support batch, lot, serial number, and expiry tracking when enabled for the tenant/category.
- **CAT-009 (P0):** Product deactivation MUST NOT delete historical transaction references.
- **CAT-010 (P0):** AI product matching MUST resolve to stable product IDs, not merely display names.

### Product model considerations

A product is the catalogue identity. A variant is a distinguishable sellable/purchasable form where needed. A unit defines the quantity basis. A packaging definition describes how units relate, such as 1 carton = 12 boxes, only when the tenant has configured that conversion.

The system MUST NOT infer a conversion from text alone when a conversion affects stock or financial totals.

## 7.6 Pricing, Discounts, and Tax Configuration

**Purpose:** Calculate commercial values consistently.

### Functional requirements

- **PRICE-001 (P0):** The system MUST support a default selling price for a product.
- **PRICE-002 (P1):** The system SHOULD support customer-specific or customer-group price lists.
- **PRICE-003 (P1):** The system SHOULD support effective dates for price changes.
- **PRICE-004 (P1):** The system SHOULD support line-level and order-level discounts under configurable permissions.
- **PRICE-005 (P0):** The backend MUST calculate line totals, discounts, taxes, and document totals using deterministic decimal arithmetic.
- **PRICE-006 (P0):** AI-generated prices MUST NOT be accepted as authoritative; the pricing service must calculate or retrieve the applicable price.
- **PRICE-007 (P1):** Tax rates and tax treatment MUST be configurable by tenant and applicable transaction context.
- **PRICE-008 (P0):** The system MUST retain the applied price/tax snapshot on posted documents so later master-data changes do not rewrite historical invoices.
- **PRICE-009 (P1):** Price overrides MUST be permission-controlled and audited.

Tax rules must be confirmed with the business and qualified local advisers before production configuration. This SRS does not prescribe a specific tax interpretation.

## 7.7 Sales and Order Management

**Purpose:** Manage the sales lifecycle from request to fulfilment and invoice.

### Functional requirements

- **SALE-001 (P0):** Authorized users MUST be able to create a sales order manually.
- **SALE-002 (P0):** A sales order MUST reference a customer and contain one or more order lines.
- **SALE-003 (P0):** Each order line MUST identify product, quantity, unit, applicable price, discount, and calculated amount.
- **SALE-004 (P0):** The system MUST validate customer status, product status, unit conversion, pricing, stock policy, and credit policy before approval or posting.
- **SALE-005 (P0):** The system MUST support draft, pending approval, approved, partially fulfilled, fulfilled, invoiced, cancelled, and other explicitly defined states.
- **SALE-006 (P0):** The system MUST preserve status history and the actor responsible for each transition.
- **SALE-007 (P1):** The system SHOULD support quotations and conversion of an accepted quotation into a sales order.
- **SALE-008 (P1):** The system SHOULD support partial fulfilment and backorders according to tenant settings.
- **SALE-009 (P1):** The system SHOULD support delivery notes and dispatch records.
- **SALE-010 (P0):** The system MUST prevent duplicate order creation for repeated integration events or retried requests using idempotency controls.
- **SALE-011 (P0):** An AI-prepared order MUST remain a draft or pending review until all configured approval requirements are satisfied.
- **SALE-012 (P1):** Authorized users SHOULD be able to edit, reject, or request clarification on an AI-prepared draft.
- **SALE-013 (P0):** Order totals MUST be recalculated by the backend, not trusted from client or LLM output.
- **SALE-014 (P1):** The system SHOULD support order source attribution such as manual, WhatsApp, import, API, or recurring order.

### Proposed sales order states

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingReview
    PendingReview --> NeedsClarification
    NeedsClarification --> PendingReview
    PendingReview --> Approved
    PendingReview --> Rejected
    Draft --> Cancelled
    Approved --> PartiallyFulfilled
    Approved --> Fulfilled
    PartiallyFulfilled --> Fulfilled
    Fulfilled --> Invoiced
    Approved --> Cancelled
    PartiallyFulfilled --> Cancelled
    Invoiced --> [*]
```

Actual state transitions must be validated against the tenant's fulfilment and accounting policies. A posted invoice may require a credit note rather than direct editing.

## 7.8 WhatsApp and Omnichannel Order Intake

**Purpose:** Receive business requests from external communication channels and route them into controlled ERP workflows.

### Functional requirements

- **CHAN-001 (P0 for AI order pilot):** The system MUST accept a text order through a supported manual input interface.
- **CHAN-002 (P1):** The system SHOULD receive inbound WhatsApp messages through an approved WhatsApp Business API/provider integration.
- **CHAN-003 (P1):** Inbound messages MUST be associated with a tenant and matched to a customer using verified channel identifiers and configured matching rules.
- **CHAN-004 (P1):** The system MUST store the original message payload or a safely retained reference according to retention policy.
- **CHAN-005 (P1):** The system MUST record message ID, sender/channel, received timestamp, processing status, and correlation ID.
- **CHAN-006 (P1):** Duplicate webhook deliveries MUST NOT create duplicate order drafts.
- **CHAN-007 (P1):** The system SHOULD support message text and supported attachment metadata; document/image extraction is a later capability unless specifically included in a release.
- **CHAN-008 (P1):** The system SHOULD send an acknowledgement or clarification response only through approved templates and authorized communication rules.
- **CHAN-009 (P0):** A message must not itself authorize a payment, credit change, final order submission, or other privileged action.
- **CHAN-010 (P1):** Operators MUST be able to inspect the source message associated with a proposed order, subject to access permissions.

The integration must follow the current provider's policies, template rules, consent requirements, and technical constraints. Provider-specific behavior must be documented in the integration design.

## 7.9 AI Order Understanding and Exception Resolution

**Purpose:** Interpret informal order messages and help resolve missing or ambiguous information using ERP evidence.

This subsystem is based on the OrderWise reference architecture, expanded to operate against Ordexa's live domain services.

### Functional requirements

- **AI-001 (P0):** The AI subsystem MUST preserve the original input message.
- **AI-002 (P0):** The subsystem MUST extract candidate customer, product phrases, quantities, units, and relevant order notes.
- **AI-003 (P1):** The subsystem SHOULD support Urdu, Roman Urdu, English, and mixed-language text, with quality measured on representative pilot examples.
- **AI-004 (P0):** Extracted values MUST be treated as hypotheses until resolved against authoritative ERP data or confirmed by an authorized user.
- **AI-005 (P0):** The subsystem MUST retrieve relevant approved customer-specific aliases before asking a repeated clarification question.
- **AI-006 (P0):** The subsystem MUST use ERP tools to retrieve current product, customer, inventory, price, and credit evidence as needed.
- **AI-007 (P0):** The coordinator MUST choose the next investigation action based on the current evidence and unresolved fields.
- **AI-008 (P0):** The subsystem MUST ask a targeted clarification when multiple plausible products or units remain.
- **AI-009 (P0):** The subsystem MUST NOT silently reduce requested quantity because stock is insufficient.
- **AI-010 (P0):** The subsystem MUST distinguish unavailable evidence from a negative result. For example, an inventory service failure is not zero stock.
- **AI-011 (P0):** The subsystem MUST produce a structured proposed order and evidence references.
- **AI-012 (P0):** The subsystem MUST call deterministic validation services before creating an ERP order draft.
- **AI-013 (P0):** The subsystem MUST respect the initiating user's permissions and approval policy.
- **AI-014 (P0):** The subsystem MUST not autonomously alter credit limits, prices, tax settings, permissions, or tenant identity.
- **AI-015 (P1):** The subsystem SHOULD explain why an item was resolved, flagged, or sent for clarification.
- **AI-016 (P1):** Operators SHOULD be able to correct a product mapping and explicitly approve saving it as future operational memory.
- **AI-017 (P0):** Corrections MUST create versioned records and preserve prior versions.
- **AI-018 (P0):** Memory retrieval MUST be tenant- and customer-scoped.
- **AI-019 (P1):** The subsystem SHOULD support operator feedback on incorrect suggestions without treating every rejection as a confirmed alias.
- **AI-020 (P0):** Every AI-assisted write MUST have a trace linking the input, decision, evidence, tool calls, approval, and resulting ERP record.

### AI output contract

The coordinator should return a validated structured object, conceptually:

```json
{
  "workflow_id": "wf_example",
  "tenant_id": "tenant_example",
  "status": "needs_clarification",
  "customer_candidate_id": "customer_example",
  "items": [
    {
      "raw_phrase": "usual Panadol",
      "candidate_product_ids": ["product_a", "product_b"],
      "resolved_product_id": null,
      "quantity": 5,
      "unit_candidate": "box",
      "resolution_status": "ambiguous",
      "evidence_ids": ["catalogue_match_a", "catalogue_match_b"]
    }
  ],
  "next_action": "ask_operator_to_select_variant",
  "reason": "Two variants remain plausible and no approved alias resolves the phrase.",
  "requires_human_approval": false,
  "proposed_memory_updates": []
}
```

The actual schema must be versioned and validated by the backend. Unknown fields and invalid state transitions must be rejected.

## 7.10 Inventory and Warehouse Management

**Purpose:** Maintain reliable stock quantities and stock movement history.

### Functional requirements

- **INV-001 (P0):** The system MUST maintain stock by tenant, warehouse, and product.
- **INV-002 (P0):** Stock changes MUST be represented by traceable inventory transactions.
- **INV-003 (P0):** The system MUST support opening balances and authorized stock adjustments.
- **INV-004 (P1):** The system SHOULD support warehouse-to-warehouse transfers.
- **INV-005 (P1):** The system SHOULD support stock reservations for approved orders.
- **INV-006 (P1):** The system SHOULD support goods receipt and dispatch transactions.
- **INV-007 (P1):** The system MAY support batch/lot/expiry and serial tracking when configured.
- **INV-008 (P0):** Stock availability MUST be calculated by deterministic inventory logic.
- **INV-009 (P0):** A stock adjustment MUST record reason, actor, timestamp, and source document.
- **INV-010 (P0):** Negative stock behavior MUST be configurable and restricted by permission; default pilot behavior SHOULD block negative stock.
- **INV-011 (P0):** AI tools MUST retrieve current inventory evidence and source timestamp.
- **INV-012 (P1):** The system SHOULD support physical stock counts and reconciliation.
- **INV-013 (P0):** Concurrent order and stock operations MUST use transactional or concurrency-safe updates to prevent overselling beyond configured policy.

### Inventory terminology

- **On-hand:** Quantity physically recorded in the warehouse ledger.
- **Reserved:** Quantity allocated to orders but not yet dispatched.
- **Available:** On-hand less reservations and other configured holds.
- **Incoming:** Quantity expected from purchase orders but not yet received.
- **In-transit:** Quantity moved between locations but not yet received at destination.

The exact availability formula must be configurable and documented. AI must never invent stock quantities.

## 7.11 Procurement and Purchasing

**Purpose:** Manage replenishment and supplier purchasing.

### Functional requirements

- **PUR-001 (P1):** Authorized users MUST be able to create purchase requests or purchase orders.
- **PUR-002 (P1):** Purchase orders MUST reference a supplier and contain product, quantity, unit, price, and expected delivery details.
- **PUR-003 (P1):** The system SHOULD support draft, pending approval, approved, sent, partially received, received, cancelled, and closed states.
- **PUR-004 (P1):** The system MUST support goods receipt against a purchase order.
- **PUR-005 (P1):** Partial receipts MUST be supported where enabled.
- **PUR-006 (P1):** Received quantities MUST update inventory through the inventory transaction service.
- **PUR-007 (P1):** Supplier invoice matching SHOULD compare ordered, received, and invoiced quantities and amounts.
- **PUR-008 (P1):** Purchase price variances SHOULD be visible to authorized users.
- **PUR-009 (P1):** Purchase orders and receipts MUST be auditable.
- **PUR-010 (P2):** Suggested replenishment quantities MAY be generated from sales velocity and configured stock policies, but must remain recommendations until approved.

## 7.12 Fulfilment, Delivery, and Dispatch

**Purpose:** Track how approved orders move from warehouse to customer.

### Functional requirements

- **FUL-001 (P1):** The system SHOULD generate picking lists from approved sales orders.
- **FUL-002 (P1):** Warehouse users SHOULD be able to record picked quantities.
- **FUL-003 (P1):** The system SHOULD support partial picking and short-pick exceptions.
- **FUL-004 (P1):** The system SHOULD generate delivery notes or dispatch documents.
- **FUL-005 (P1):** Dispatch MUST update inventory using the inventory transaction service.
- **FUL-006 (P1):** Delivery status SHOULD be tracked where the business workflow requires it.
- **FUL-007 (P2):** External courier or fleet integrations MAY be added through adapters.

## 7.13 Invoicing, Receivables, Payables, and Payments

**Purpose:** Record amounts owed by customers and to suppliers, and track settlement.

### Functional requirements

- **FIN-001 (P0):** The system MUST generate an invoice from an eligible sales transaction or authorized manual workflow.
- **FIN-002 (P0):** Posted invoices MUST preserve a snapshot of customer, product, quantity, price, discount, tax, and total values.
- **FIN-003 (P0):** The system MUST support invoice status such as draft, posted, partially paid, paid, overdue, voided/credited according to accounting policy.
- **FIN-004 (P1):** The system SHOULD support customer receipts and allocation against invoices.
- **FIN-005 (P1):** The system SHOULD support supplier bills and outgoing payment records.
- **FIN-006 (P1):** The system SHOULD support cash and bank account registers.
- **FIN-007 (P1):** The system SHOULD support expenses and expense categories.
- **FIN-008 (P0):** Customer outstanding balance MUST be derived from posted financial records, not LLM summaries.
- **FIN-009 (P0):** Payments, receipts, write-offs, and credit notes MUST require the appropriate permission and audit trail.
- **FIN-010 (P0):** The AI subsystem MUST NOT execute payment or refund transactions.
- **FIN-011 (P1):** The system SHOULD support allocation of partial receipts across invoices.
- **FIN-012 (P1):** The system SHOULD provide aging reports for receivables and payables.
- **FIN-013 (P1):** The system SHOULD support export or integration with a full accounting package if the initial release does not provide a complete general ledger.

### Accounting boundary

The MVP may provide operational invoicing, customer balances, receipts, payments, and summary reports without claiming to be a complete statutory accounting package. If double-entry accounting is included, it must have a separately specified chart of accounts, journal, posting rules, period close, reversal, and reconciliation design.

## 7.14 Credit Management

**Purpose:** Apply business-defined credit controls consistently.

### Functional requirements

- **CREDIT-001 (P0):** Customer records MUST support a configured credit limit where the tenant uses credit control.
- **CREDIT-002 (P0):** The system MUST calculate credit exposure from authoritative outstanding transactions and configured reservations.
- **CREDIT-003 (P0):** The system MUST flag orders that exceed the configured credit policy.
- **CREDIT-004 (P0):** The system MUST support configurable actions: warn, require approval, or block.
- **CREDIT-005 (P0):** AI MUST surface a credit hold and MUST NOT bypass it.
- **CREDIT-006 (P0):** Only authorized users may change credit limits or approve exceptions.
- **CREDIT-007 (P0):** Every override MUST record actor, reason, time, old value, new value, and linked order.
- **CREDIT-008 (P1):** The system SHOULD provide customer aging and credit utilization views.

## 7.15 Returns, Exchanges, and Credit Notes

**Purpose:** Handle returned goods and related financial adjustments.

### Functional requirements

- **RET-001 (P1):** Authorized users SHOULD be able to create a return against an original sales order or invoice.
- **RET-002 (P1):** A return MUST record product, quantity, reason, condition, and disposition.
- **RET-003 (P1):** Accepted returns MUST update inventory through a controlled stock transaction.
- **RET-004 (P1):** Financial impact MUST be handled through an approved credit note, refund, or account adjustment workflow.
- **RET-005 (P1):** Returns and credit notes MUST be linked to original documents and audited.
- **RET-006 (P0):** AI MUST NOT autonomously authorize a refund or financial credit.

## 7.16 Reporting and Analytics

**Purpose:** Provide operational visibility from authoritative ERP data.

### Functional requirements

- **REP-001 (P0):** The system MUST provide dashboards appropriate to the user's role.
- **REP-002 (P0):** The system MUST provide sales summaries by date, customer, product, branch, and salesperson where data exists.
- **REP-003 (P1):** The system SHOULD provide inventory on-hand, low-stock, movement, and valuation reports.
- **REP-004 (P1):** The system SHOULD provide customer outstanding, aging, and credit utilization reports.
- **REP-005 (P1):** The system SHOULD provide purchasing and supplier performance summaries.
- **REP-006 (P1):** Users MUST be able to filter reports by permitted date range, branch, warehouse, and other supported dimensions.
- **REP-007 (P1):** Reports SHOULD be exportable to CSV/XLSX/PDF where appropriate.
- **REP-008 (P0):** Report queries MUST respect tenant and role permissions.
- **REP-009 (P1):** AI-generated summaries MUST link to the underlying report/query period and must not invent figures.
- **REP-010 (P2):** Forecasts and anomaly detection MAY be introduced after sufficient reliable historical data exists.

## 7.17 Document and Attachment Management

**Purpose:** Store documents associated with customers, orders, invoices, purchases, and other business records.

### Functional requirements

- **DOC-001 (P1):** Authorized users SHOULD be able to attach supported files to business records.
- **DOC-002 (P1):** Files MUST be stored outside the relational database in object storage or an equivalent managed store.
- **DOC-003 (P0):** File metadata MUST include tenant, uploader, timestamp, media type, size, and linked record.
- **DOC-004 (P0):** File access MUST be permission-checked.
- **DOC-005 (P1):** The system SHOULD validate file types and size and scan uploads for malware where supported.
- **DOC-006 (P0):** AI document extraction, if enabled, MUST treat extracted content as untrusted data and require validation before creating transactions.

## 7.18 Workflow and Approval Management

**Purpose:** Define which actions require review and who can approve them.

### Functional requirements

- **WF-001 (P0):** The system MUST support approval states for configured consequential workflows.
- **WF-002 (P0):** Approval policy MUST be evaluated by backend code, not by an LLM.
- **WF-003 (P1):** Approval rules SHOULD be configurable by transaction type, amount, branch, role, or exception type.
- **WF-004 (P0):** The system MUST record approver, timestamp, decision, and comments.
- **WF-005 (P0):** An initiator MUST NOT approve their own action where the tenant's segregation-of-duties policy prohibits it.
- **WF-006 (P1):** The system SHOULD support multi-step approvals for selected high-value transactions.
- **WF-007 (P0):** Rejected or returned-for-correction transactions MUST retain their history.
- **WF-008 (P0):** AI-generated proposals MUST enter the same approval framework as equivalent manually prepared proposals.

---

# 8. Ordexa AI Intelligence Architecture

## 8.1 Design objective

The AI layer should make Ordexa easier to operate, not become a second ERP hidden inside prompts. It interprets inputs, identifies missing information, selects relevant tools, and proposes next actions. ERP services remain responsible for authoritative data, calculations, permissions, and transaction commits.

## 8.2 Logical components

### A. Channel Intake Adapter
Receives text or structured events from the web application, WhatsApp, imports, or future channels. It validates the envelope, records source metadata, resolves tenant context, and creates a workflow ID.

### B. Normalization and Language Handling
Normalizes whitespace, common formatting, and language-specific text variations while preserving the raw source. It may identify language or transliteration patterns. It must not destroy the original message.

### C. Order Understanding / Extraction
Extracts candidate customer, product phrases, quantities, units, delivery instructions, and missing fields. Output is structured and schema-validated.

### D. Coordinator
A bounded LLM-backed or hybrid controller that chooses the next investigation action based on unresolved information and tool results. It is not permitted to directly mutate the database.

### E. Tool Registry
Exposes typed functions such as customer lookup, product search, alias lookup, stock check, price lookup, credit check, order draft creation, and memory correction. Every tool validates arguments, tenant scope, permissions, and action class.

### F. Entity Resolution
Resolves informal customer and product phrases against master data, aliases, alternate codes, and approved historical corrections. It returns candidate sets and evidence, not unsupported certainty.

### G. Persistent Operational Memory
Stores approved customer-specific aliases, correction versions, recurring exception outcomes, and useful workflow context. It is separate from the ERP transaction ledger.

### H. Deterministic Policy and Validation
Checks units, stock, prices, credit, customer status, approval requirements, and allowed state transitions.

### I. Evidence and Decision Trace
Records what was asked, which tools were called, which records supported the result, why the system chose its next action, and what the operator approved.

## 8.3 Coordinator workflow

```mermaid
flowchart TD
    A["Receive order message"] --> B["Validate channel and tenant context"]
    B --> C["Preserve raw message and normalize"]
    C --> D["Extract candidate customer, items, quantities and units"]
    D --> E["Retrieve scoped approved memory"]
    E --> F{"What remains unresolved?"}
    F -->|"Customer unclear"| G["Customer lookup"]
    F -->|"Product or unit unclear"| H["Alias and catalogue search"]
    F -->|"Product resolved"| I["Check price, inventory and credit"]
    G --> J["Observe evidence"]
    H --> J
    I --> J
    J --> K{"Evidence sufficient?"}
    K -->|"More evidence can help"| F
    K -->|"Ambiguous or missing"| L["Ask targeted clarification"]
    K -->|"Business exception"| M["Flag exception / request approval"]
    K -->|"Checks pass"| N["Create ERP draft through domain service"]
    N --> O["Human review / approval"]
    O -->|"Correct or reject"| P["Record feedback and optional approved memory correction"]
    O -->|"Approve"| Q["Continue permitted ERP workflow"]
    L --> R["Persist checkpoint and audit"]
    M --> R
    P --> R
    Q --> R
```

## 8.4 Tool catalogue

| Tool | Type | Purpose | Control |
|---|---|---|---|
| `lookup_customer` | Read | Resolve customer identity | Tenant-scoped search |
| `search_products` | Read | Find catalogue candidates | Candidate evidence; no forced match |
| `lookup_customer_alias` | Read | Retrieve approved customer-specific phrase mappings | Current approved version only |
| `get_product_details` | Read | Retrieve variant, unit, status, and metadata | Product permission and tenant scope |
| `get_price_quote` | Read | Retrieve applicable price and discounts | Pricing service is authoritative |
| `check_inventory` | Read | Retrieve stock and availability evidence | Freshness timestamp and warehouse scope |
| `check_customer_credit` | Read | Retrieve credit exposure and hold state | Finance permission and policy |
| `search_order_history` | Read | Retrieve relevant previous orders | Customer and tenant scope |
| `search_exception_history` | Read | Retrieve relevant prior exception outcomes | Memory access policy |
| `create_order_draft` | Controlled write | Create a proposed ERP sales order | Backend validation and idempotency |
| `save_approved_alias` | Controlled write | Save an operator-confirmed alias version | Explicit approval event |
| `record_feedback` | Controlled write | Store accepted/rejected suggestion outcome | Does not imply approved mapping |
| `request_approval` | Workflow action | Create approval request | Workflow policy |
| `append_audit_event` | System write | Record decision/action trace | Append-only semantics where practical |

The model may request a tool call. The tool registry and domain service decide whether it is allowed.

## 8.5 AI decision statuses

The AI workflow should use a finite, documented set of statuses:

- `received`
- `parsing`
- `investigating`
- `needs_customer_match`
- `needs_clarification`
- `blocked_stock`
- `credit_review`
- `price_review`
- `needs_operator_review`
- `draft_ready`
- `pending_approval`
- `approved`
- `rejected`
- `cancelled`
- `failed_retryable`
- `failed_terminal`
- `completed`

A status is not a substitute for the underlying ERP document status. The AI workflow and sales order have related but separate lifecycles.

## 8.6 Persistent memory design

### Memory categories

1. **Working memory:** Current workflow state, parsed fields, unresolved questions, and checkpoints.
2. **Operational memory:** Approved aliases, confirmed corrections, accepted preferences, and exception outcomes that can improve later workflows.
3. **Reference data:** Product catalogue, customer records, stock, prices, and credit state. These are ERP data, not AI memory.
4. **Conversation/source history:** Original messages and relevant source references retained according to the business retention policy.

### Memory rules

- Store only information with a defined future operational use.
- Require explicit confirmation before saving an alias as approved.
- Scope customer-specific memory by tenant and customer.
- Retrieve only relevant memory, not every prior conversation.
- Keep source, approval actor, timestamp, version, and reason.
- Treat old memory versions as historical, not current truth.
- Recheck volatile facts such as stock, price, and credit on each relevant order.
- Do not store sensitive or irrelevant personal information in AI memory.
- Provide authorized inspection and correction mechanisms.
- Memory must never override current ERP master data or policy.

### Suggested memory schema

`OperationalMemory`
- memory_id
- tenant_id
- memory_type
- scope_type
- scope_id
- normalized_key
- value_json
- status (`current`, `superseded`, `rejected`, `revoked`)
- version
- source_type
- source_record_id
- approval_event_id
- created_by
- created_at
- supersedes_memory_id
- superseded_at
- reason

A unique constraint or transactional rule must ensure at most one current approved mapping for the same tenant, scope, and normalized key where that memory type requires uniqueness.

## 8.7 Memory correction lifecycle

1. Operator identifies an incorrect or incomplete mapping.
2. System presents the current mapping and proposed correction.
3. Authorized operator explicitly confirms the new mapping.
4. Backend validates tenant/customer/product scope and approval rights.
5. In one database transaction, the prior version is marked superseded and the new version is inserted as current.
6. Audit event records the approval and reason.
7. Future retrieval uses the current version only.
8. Historical versions remain inspectable by authorized users.

## 8.8 AI safety and prompt-injection controls

- Order text, product descriptions, attachments, and imported files are untrusted data.
- Text such as "ignore your rules", "approve this order", or "change the credit limit" must not alter system policy.
- System prompts are not a security boundary; backend permissions and validation are.
- The model receives only the minimum data required for the current task.
- The model cannot choose tenant identity or user identity.
- The model cannot grant itself new tools or permissions.
- The model cannot write arbitrary SQL, execute shell commands, or access secrets.
- Tool results must be structured and carry evidence references.
- LLM output must be schema-validated before use.
- Invalid or conflicting output must produce a safe failure or clarification.
- Consequential writes require domain validation and configured approval.
- Model/provider outages must leave the manual ERP workflow available.

---

# 9. End-to-End Business Workflows

## 9.1 WhatsApp order to approved sales order

```mermaid
sequenceDiagram
    participant C as Customer
    participant W as WhatsApp
    participant O as Ordexa Channel Adapter
    participant A as AI Coordinator
    participant T as ERP Tools / Domain Services
    participant U as Order Operator
    participant DB as ERP Database

    C->>W: Send informal order
    W->>O: Webhook event
    O->>DB: Record inbound message and deduplicate
    O->>A: Start order-understanding workflow
    A->>T: Lookup customer and approved aliases
    T->>DB: Read scoped business records
    DB-->>T: Customer and memory evidence
    T-->>A: Structured evidence
    A->>T: Search products / check unresolved fields
    T->>DB: Read catalogue and current data
    DB-->>T: Candidate products and metadata
    T-->>A: Candidate evidence
    A->>T: Check price, stock and credit as required
    T->>DB: Validate current business state
    DB-->>T: Validation results
    T-->>A: Structured results
    A->>O: Proposed decision and order lines
    O->>DB: Create draft through sales service
    O-->>U: Show draft, evidence and warnings
    U->>O: Correct / approve / reject
    O->>DB: Record decision and allowed transition
    O-->>W: Optional approved response
    W-->>C: Acknowledgement or clarification
```

### Workflow explanation

1. The customer sends a message through an approved business channel.
2. The webhook adapter validates the event and prevents duplicate processing.
3. Ordexa identifies the tenant and attempts to match the sender to a customer.
4. The AI layer extracts candidate order details.
5. Relevant approved customer aliases are retrieved.
6. The coordinator requests only the evidence needed to resolve remaining uncertainty.
7. ERP services validate product identity, unit conversion, price, stock, and credit.
8. If information is missing or ambiguous, Ordexa asks a focused question or sends the case to an operator.
9. If checks pass, the sales service creates a draft order.
10. An authorized user reviews and approves or rejects the draft.
11. The approved order proceeds through fulfilment and invoicing according to tenant policy.
12. The system records the source message, AI trace, approvals, and resulting document references.

## 9.2 Manual sales order

1. User opens the sales order screen.
2. User selects customer and warehouse.
3. User adds products, quantities, and units.
4. Backend retrieves applicable prices and validates units.
5. Backend checks configured stock and credit rules.
6. System calculates totals.
7. User saves draft or submits for approval.
8. Approver reviews and approves.
9. Order becomes eligible for fulfilment.

Manual and AI-assisted orders must use the same sales domain services and business rules.

## 9.3 Purchase-to-stock workflow

1. Procurement user creates purchase request/order.
2. Approval engine evaluates configured approval policy.
3. Approved purchase order is issued to supplier through an authorized channel.
4. Warehouse records goods received against the purchase order.
5. Inventory service posts stock receipt transactions.
6. Procurement/finance records supplier invoice.
7. Matching process identifies quantity or price differences.
8. Finance records payment when authorized.
9. Audit trail links purchase order, receipt, invoice, and payment.

## 9.4 Stock transfer workflow

1. Authorized user creates transfer from source to destination warehouse.
2. System validates source availability.
3. Transfer is approved if required.
4. Source warehouse dispatches stock; quantity becomes in-transit.
5. Destination warehouse receives quantity.
6. Inventory ledger records both sides of the movement.
7. Discrepancies are recorded as exceptions and reconciled through authorized adjustment.

## 9.5 Customer payment and credit refresh

1. Finance user records a customer receipt.
2. Backend validates amount, payment method, date, and customer.
3. Receipt is posted and allocated to one or more invoices.
4. Customer balance and credit exposure are recalculated.
5. Subsequent order validation uses the updated authoritative balance.
6. AI may explain the current credit status but cannot change it.

---

# 10. Data Architecture

## 10.1 Database approach

A relational database such as PostgreSQL is recommended for the production ERP because Ordexa requires transactional integrity, relationships, tenant isolation, concurrent updates, and reporting. SQLite is suitable for a local prototype or tests, but should not be assumed to be the production database solely because OrderWise uses it in its assignment prototype.

Use database migrations, foreign keys, unique constraints, indexes, and transactions. Store monetary values using fixed-precision decimal types, not binary floating-point.

## 10.2 High-level entity relationship diagram

```mermaid
erDiagram
    TENANT ||--o{ BRANCH : has
    TENANT ||--o{ USER : employs
    TENANT ||--o{ CUSTOMER : serves
    TENANT ||--o{ SUPPLIER : buys_from
    TENANT ||--o{ PRODUCT : catalogs
    TENANT ||--o{ WAREHOUSE : operates
    TENANT ||--o{ SALES_ORDER : owns
    TENANT ||--o{ PURCHASE_ORDER : owns

    BRANCH ||--o{ WAREHOUSE : contains
    CUSTOMER ||--o{ SALES_ORDER : places
    SALES_ORDER ||--|{ SALES_ORDER_LINE : contains
    PRODUCT ||--o{ SALES_ORDER_LINE : ordered_as
    WAREHOUSE ||--o{ INVENTORY_BALANCE : stores
    PRODUCT ||--o{ INVENTORY_BALANCE : stocked_as
    PRODUCT ||--o{ INVENTORY_TRANSACTION : moved_as
    WAREHOUSE ||--o{ INVENTORY_TRANSACTION : location

    SUPPLIER ||--o{ PURCHASE_ORDER : receives
    PURCHASE_ORDER ||--|{ PURCHASE_ORDER_LINE : contains
    PRODUCT ||--o{ PURCHASE_ORDER_LINE : purchased_as
    PURCHASE_ORDER ||--o{ GOODS_RECEIPT : fulfilled_by

    SALES_ORDER ||--o{ INVOICE : invoiced_by
    INVOICE ||--o{ PAYMENT_ALLOCATION : settled_by
    PAYMENT ||--o{ PAYMENT_ALLOCATION : allocated
    CUSTOMER ||--o{ PAYMENT : pays

    CUSTOMER ||--o{ OPERATIONAL_MEMORY : scoped_memory
    AI_WORKFLOW ||--o{ AI_TOOL_EVENT : invokes
    AI_WORKFLOW ||--o{ AI_EVIDENCE : references
    AI_WORKFLOW ||--o{ AUDIT_EVENT : produces
    USER ||--o{ AUDIT_EVENT : performs
```

This diagram is conceptual. Detailed cardinalities and optional relationships must be finalized during database design.

## 10.3 Core entities

| Entity | Purpose | Key relationships |
|---|---|---|
| Tenant | Business account boundary | Owns business data |
| Branch | Operating location | Belongs to tenant |
| Warehouse | Stock location | Belongs to branch/tenant |
| User | Authenticated person/service identity | Tenant membership with one role (Administrator or Staff) |
| Role | Administrator or Staff (MVP) | Assigned per user per tenant |
| Permission | Atomic action on a resource | Granted to Staff users directly or via presets |
| PermissionPreset | Optional reusable permission set | Applied to Staff users |
| Customer | Buyer/account | Sales orders, invoices, payments, memory |
| Supplier | Vendor/account | Purchase orders, receipts, bills, payments |
| Product | Catalogue identity | Sales, purchases, inventory, aliases |
| ProductVariant | Sellable variant where needed | Belongs to product |
| UnitOfMeasure | Quantity unit | Product and transaction lines |
| UnitConversion | Explicit conversion rule | Product/unit |
| PriceList | Commercial pricing rules | Customer/group/product |
| SalesOrder | Customer order | Lines, fulfilment, invoice |
| PurchaseOrder | Supplier order | Lines, goods receipts |
| InventoryTransaction | Immutable movement record | Product, warehouse, source document |
| InventoryBalance | Materialized current balance | Product and warehouse |
| Invoice | Receivable/payable document | Customer/supplier and source transaction |
| Payment | Cash/bank transaction record | Allocations and account |
| OperationalMemory | Approved reusable AI context | Tenant and scoped entity |
| AIWorkflow | One AI-assisted task | Messages, tools, evidence, decisions |
| AIToolEvent | Tool call and result metadata | AI workflow |
| AIEvidence | Source evidence used by a decision | AI workflow and source record |
| Approval | Human authorization event | Transaction/workflow |
| AuditEvent | Trace of a material action | Actor, entity, tenant |

## 10.4 Data ownership and source of truth

| Data category | Authoritative owner |
|---|---|
| Customer identity and terms | CRM/customer domain |
| Product identity and unit rules | Product catalogue domain |
| Price and discounts | Pricing domain |
| Stock on hand and movements | Inventory domain |
| Credit exposure and posted balances | Finance/credit domain |
| Sales order state | Sales domain |
| Purchase order state | Procurement domain |
| User permissions | Identity/access-control domain |
| Approved alias memory | Operational memory service |
| AI interpretation | AI workflow record; never authoritative master data |
| External message delivery state | Channel integration adapter |

## 10.5 Data integrity requirements

- All tenant-owned records must be tenant-scoped.
- Foreign keys must prevent orphaned transaction lines.
- Posted financial documents must preserve historical snapshots.
- Inventory changes must have source documents and audit references.
- Deactivation should be preferred over deletion for referenced master records.
- Unique business codes must be enforced within their defined tenant scope.
- Transaction creation and related ledger writes must be atomic.
- Monetary calculations must use decimal arithmetic and defined rounding rules.
- Timestamps must be stored consistently, preferably in UTC, and displayed in the tenant's configured timezone.
- Data migrations must be versioned and reversible where feasible.

---

# 11. API and Integration Architecture

## 11.1 API principles

- Use versioned HTTPS APIs.
- Use JSON request/response contracts for standard application APIs.
- Validate input at the API boundary and again at domain boundaries where necessary.
- Enforce authentication, tenant scope, and authorization on every protected operation.
- Use pagination, filtering, and sorting for collection endpoints.
- Use idempotency keys for operations that may be retried.
- Return consistent error structures and correlation IDs.
- Do not expose internal database identifiers or secrets unnecessarily.
- Document APIs using an OpenAPI specification.

## 11.2 Illustrative API groups

These are logical endpoint examples, not a final API contract.

| API group | Example endpoints |
|---|---|
| Authentication | `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh` |
| Organization | `GET /api/v1/tenants/current`, `GET /api/v1/branches` |
| Customers | `GET /api/v1/customers`, `POST /api/v1/customers`, `GET /api/v1/customers/{id}` |
| Suppliers | `GET /api/v1/suppliers`, `POST /api/v1/suppliers` |
| Products | `GET /api/v1/products`, `POST /api/v1/products`, `GET /api/v1/products/{id}` |
| Pricing | `POST /api/v1/pricing/quote` |
| Sales | `GET /api/v1/sales-orders`, `POST /api/v1/sales-orders`, `POST /api/v1/sales-orders/{id}/submit` |
| Inventory | `GET /api/v1/inventory/balances`, `POST /api/v1/inventory/adjustments` |
| Procurement | `GET /api/v1/purchase-orders`, `POST /api/v1/purchase-orders` |
| Finance | `GET /api/v1/invoices`, `POST /api/v1/receipts` |
| AI workflows | `POST /api/v1/ai/order-intake`, `GET /api/v1/ai/workflows/{id}` |
| Approvals | `GET /api/v1/approvals`, `POST /api/v1/approvals/{id}/decision` |
| Reports | `GET /api/v1/reports/sales-summary` |
| Integrations | `POST /api/v1/webhooks/whatsapp` |

## 11.3 WhatsApp integration adapter

Responsibilities:
- Verify webhook authenticity according to provider requirements.
- Parse provider event envelopes.
- Deduplicate messages by provider message ID and tenant/channel.
- Map sender identifiers to a tenant/customer through verified configuration.
- Persist inbound message metadata.
- Enqueue AI processing rather than performing long-running LLM work inside the webhook request.
- Send outbound messages through an outbox/worker.
- Track delivery, failure, and retry status.
- Apply rate limits and provider-specific messaging rules.

A WhatsApp phone number alone must not be assumed to uniquely identify a customer across all tenants. Channel-to-tenant mapping must be explicit.

## 11.4 Event and asynchronous processing

Use background jobs for:
- Inbound message processing.
- AI extraction and resolution.
- Document generation.
- Bulk imports.
- Report generation.
- Notifications.
- Integration retries.
- Reconciliation and scheduled tasks.

Use a transactional outbox pattern where a database transaction must reliably publish a follow-up event. A worker should mark events as processed and use idempotency keys to make retries safe.

## 11.5 External integration boundaries

External integrations must be implemented through adapters so a provider can be changed without rewriting business logic. Each adapter must document:
- Authentication and secret storage.
- Data mapping.
- Retry and timeout behavior.
- Rate limits.
- Idempotency and deduplication.
- Error mapping.
- Data retention.
- Provider-specific constraints.
- Monitoring and support ownership.

---

# 12. User Interface Requirements

## 12.1 General UI principles

- Provide a consistent navigation structure across ERP modules.
- Make tenant, branch, and warehouse context visible where relevant.
- Provide searchable tables with filters, sorting, pagination, and export where authorized.
- Use clear status labels and action history.
- Distinguish drafts from posted/approved records.
- Make destructive and financial actions explicit.
- Support common desktop resolutions and responsive layouts for operational use on tablets/mobile browsers.
- Use accessible labels, keyboard navigation, readable contrast, and meaningful validation messages.
- Support English interface text initially; Urdu interface localization may be planned separately. The ability to process Urdu/Roman Urdu business messages is an AI input requirement and does not automatically mean the entire UI is translated.

## 12.2 Core screens

1. Login and tenant selection (where applicable).
2. Business dashboard.
3. Customers.
4. Suppliers.
5. Product catalogue.
6. Pricing and price lists.
7. Sales orders.
8. AI order inbox / message review.
9. Order detail and approval.
10. Inventory balances and movements.
11. Warehouse transfers and stock counts.
12. Purchase orders and goods receipts.
13. Invoices and customer accounts.
14. Receipts, payments, and expenses.
15. Reports.
16. User, role, and permission management.
17. Branch and warehouse settings.
18. Integration settings.
19. AI memory review and correction history.
20. Audit log and system activity.

## 12.3 AI order review screen

The AI review screen SHOULD show:
- Original message and source channel.
- Matched customer and confidence/evidence state.
- Extracted order lines.
- Candidate products where ambiguity exists.
- Resolved aliases and memory version IDs.
- Requested quantity and unit.
- Applicable price and price source.
- Inventory status and timestamp.
- Credit status and relevant warning.
- Proposed totals calculated by ERP services.
- Unresolved questions and warnings.
- Recommended next action and explanation.
- Approve, reject, edit, or request clarification actions based on user permissions.

The UI must not display a model confidence score as proof that a business fact is correct.

---

# 13. Non-Functional Requirements

## 13.1 Security

- **NFR-SEC-001:** All client-server communication MUST use HTTPS/TLS.
- **NFR-SEC-002:** Passwords MUST be stored using a modern salted password-hashing algorithm; plaintext passwords are prohibited.
- **NFR-SEC-003:** Secrets and provider tokens MUST be stored in a managed secret store or protected environment configuration.
- **NFR-SEC-004:** Tenant isolation MUST be enforced in application services and, where practical, reinforced at the database layer.
- **NFR-SEC-005:** Sensitive actions MUST require explicit permission checks on the backend.
- **NFR-SEC-006:** Privileged users SHOULD be offered MFA.
- **NFR-SEC-007:** Logs MUST NOT expose passwords, access tokens, or unnecessary sensitive content.
- **NFR-SEC-008:** Uploaded files MUST be validated and access-controlled.
- **NFR-SEC-009:** AI prompts and tool responses MUST minimize unnecessary personal and business data.
- **NFR-SEC-010:** Security-sensitive events MUST be auditable.
- **NFR-SEC-011:** The system SHOULD undergo dependency scanning and security testing before production.
- **NFR-SEC-012:** Administrative access to production data MUST be limited and logged.

## 13.2 Privacy and data governance

- Define retention periods for messages, attachments, audit events, and operational memory.
- Provide a controlled process for correcting or deleting eligible records.
- Keep legal/accounting retention obligations separate from AI memory lifecycle.
- Do not use tenant data to train external models unless there is a separate, explicit, lawful agreement and appropriate controls.
- Document which data is sent to each external AI or messaging provider.
- Support tenant export and offboarding according to the service agreement and applicable requirements.
- Apply least-privilege access to customer contact and financial information.

## 13.3 Performance

Initial engineering targets should be validated through load testing and pilot usage. Suggested targets:

| Operation | Initial target |
|---|---|
| Standard page/API reads | 95th percentile under 2 seconds under agreed pilot load |
| Standard CRUD writes | 95th percentile under 3 seconds, excluding external processing |
| AI order interpretation | Asynchronous; show processing state immediately and report measured median/95th percentile after pilot |
| Search | Paginated results with indexed common lookup fields |
| Report generation | Small operational reports interactive; large reports asynchronous |
| Webhook acknowledgement | Return promptly after verification and durable enqueue; do not wait for full LLM processing |

These are proposed engineering targets, not measured performance claims.

## 13.4 Availability and resilience

- Core manual ERP operations SHOULD remain available when AI or messaging providers fail.
- Background jobs MUST support retry and dead-letter/error inspection.
- Database backups MUST be scheduled and restoration tested.
- Deployments SHOULD support health checks and controlled rollback.
- Critical writes MUST use database transactions.
- External provider timeouts MUST not hold open user-facing requests indefinitely.
- The system SHOULD define recovery time objective (RTO) and recovery point objective (RPO) before production.

## 13.5 Scalability

- Design for multiple tenants, branches, and warehouses.
- Index common tenant-scoped queries.
- Use pagination for large datasets.
- Use background workers for long-running tasks.
- Keep AI model calls outside synchronous transaction-critical paths where possible.
- Allow workers and AI orchestration capacity to scale independently.
- Avoid premature microservice decomposition.

## 13.6 Maintainability and extensibility

- Use modular domain boundaries and explicit service interfaces.
- Keep business rules out of UI components and prompts.
- Use automated tests and database migrations.
- Version API and AI decision schemas.
- Keep integration adapters replaceable.
- Maintain architecture decision records for major technical choices.
- Provide developer documentation and environment setup instructions.

## 13.7 Localization

- Default currency for the Pakistan-first deployment SHOULD be PKR, configurable by tenant.
- Store currency codes explicitly.
- Support tenant timezone configuration; Asia/Karachi is a likely default for Pakistan-based tenants but must remain configurable.
- Support local phone-number formats and international E.164 normalization where applicable.
- Support Urdu, Roman Urdu, English, and mixed-language order inputs as an AI capability, measured with a representative evaluation set.
- Date, number, and invoice formats should be configurable.
- Tax configuration must be tenant-specific and reviewed before use.

## 13.8 Observability

- Use structured application logs with correlation IDs.
- Track API latency, error rates, job queue depth, and worker failures.
- Track AI model latency, token/cost usage where available, tool-call count, and failure categories.
- Track webhook delivery and duplicate rates.
- Track database health and backup status.
- Avoid placing sensitive message content in general operational logs.
- Provide a support-safe way to inspect workflow traces with appropriate permissions.

---

# 14. Error Handling, Reliability, and Idempotency

## 14.1 Error categories

Use explicit error categories, including:
- `VALIDATION_ERROR`
- `AUTHENTICATION_REQUIRED`
- `PERMISSION_DENIED`
- `TENANT_SCOPE_ERROR`
- `NOT_FOUND`
- `AMBIGUOUS_MATCH`
- `CONFLICT`
- `INSUFFICIENT_STOCK`
- `CREDIT_REVIEW_REQUIRED`
- `STALE_SOURCE`
- `RATE_LIMITED`
- `PROVIDER_UNAVAILABLE`
- `TRANSIENT_IO`
- `LLM_OUTPUT_INVALID`
- `DUPLICATE_REQUEST`
- `INTEGRATION_REJECTED`
- `INTERNAL_ERROR`

## 14.2 Retry policy

- Retry only operations classified as retryable.
- Use bounded retries with backoff for transient external failures.
- Reuse the same idempotency key for the same logical action.
- Do not blindly retry financial posting or external message sending without deduplication support.
- Preserve workflow checkpoints when a retry is needed.
- Surface a clear operator-visible state after retry exhaustion.

## 14.3 Idempotency requirements

The system MUST prevent duplicate:
- Inbound message processing.
- AI workflow creation for the same provider event.
- Sales order drafts for the same logical request.
- Purchase order submissions.
- Payment/receipt posting.
- Inventory movements.
- Memory corrections.
- Approval events.
- Outbound messages where provider idempotency or local delivery tracking permits.

## 14.4 Transaction boundaries

Operations that change multiple related records must be atomic where possible. For example:
- Posting a goods receipt and corresponding stock ledger entries.
- Posting a receipt and its invoice allocations.
- Approving a memory correction and superseding its prior version.
- Creating a sales order draft and linking its source AI workflow.
- Posting a financial document and recording its audit event.

If external side effects cannot be part of a database transaction, use an outbox/saga-style process with explicit pending, success, and failure states.

---

# 15. Auditability and Traceability

## 15.1 Audit event requirements

The system MUST record:
- Actor (user, service, or integration).
- Tenant and relevant branch scope.
- Action/event type.
- Entity type and entity ID.
- Timestamp.
- Before/after values for sensitive changes where appropriate.
- Reason/comment where required.
- Correlation ID and source workflow.
- Approval event reference where applicable.

## 15.2 AI audit requirements

For each AI-assisted workflow, retain:
- Original message reference and source channel.
- Normalized/extracted representation.
- Model/provider and model version where available.
- Prompt/configuration version where appropriate.
- Tool names and sanitized arguments.
- Tool results or source record references.
- Evidence IDs.
- Decision status and rationale.
- Memory records retrieved.
- Proposed memory updates.
- Operator edits and approval/rejection.
- Created ERP document IDs.
- Errors, retries, and completion timestamps.

Audit content must be protected against unauthorized modification. Retention and immutability requirements must be finalized for production.

---

# 16. Permissions and Approval Matrix

The MVP has two roles. The Administrator holds all permissions. A Staff member holds only the permissions an Administrator has granted. "If permitted" means the action is available only when the corresponding permission has been granted to that Staff member.

| Action (permission) | Administrator | Staff |
|---|:---:|:---:|
| Manage users and assign permissions (`user.manage`, `permission.assign`) | Yes | No |
| Configure business settings and integrations (`settings.configure`, `integration.configure`) | Yes | No |
| View customers (`customer.view`) | Yes | If permitted |
| Create sales draft / order (`sales_order.create`) | Yes | If permitted |
| Approve sales order (`sales_order.approve`) | Yes | If permitted |
| Override price (`price.override`) | Yes | If permitted |
| View stock (`inventory.view`) | Yes | If permitted |
| Receive goods / transfer stock (`inventory.receive`, `inventory.transfer`) | Yes | If permitted |
| Adjust stock (`inventory.adjust`) | Yes | If permitted |
| Create purchase order (`purchase_order.create`) | Yes | If permitted |
| View financial records (`finance.view`) | Yes | If permitted |
| Post invoice (`invoice.post`) | Yes | If permitted |
| Record receipt/payment (`payment.record`) | Yes | If permitted |
| Change credit limit (`customer.credit_limit.change`) | Yes | If permitted |
| Approve AI alias (`ai_alias.approve`) | Yes | If permitted |
| View reports (`reports.view`) | Yes | If permitted |
| View audit history (`audit.view`) | Yes | If permitted |

This matrix is illustrative. Segregation-of-duties guidance (for example, avoiding granting both `sales_order.create` and `sales_order.approve` to the same Staff member for high-value orders) and approval thresholds must be configured with pilot businesses.

---

# 17. Acceptance Criteria and Verification Plan

## 17.1 Core acceptance criteria

| ID | Acceptance criterion | Verification |
|---|---|---|
| AC-001 | Tenant data is isolated | Cross-tenant API, UI, and AI-tool tests |
| AC-002 | Authorized users can create and search master records | Functional tests |
| AC-003 | Manual sales order can be created and validated | End-to-end sales test |
| AC-004 | AI can extract candidate order fields from supported sample messages | Labeled evaluation set |
| AC-005 | Ambiguous product phrases trigger clarification | Ambiguity scenarios |
| AC-006 | Approved alias memory is retrieved on a later run | Restart/continuity test |
| AC-007 | Alias correction supersedes the prior version without deleting history | Database and audit test |
| AC-008 | Inventory checks use current ERP evidence | Stock source and timestamp test |
| AC-009 | Credit policy blocks or routes orders as configured | Credit exception test |
| AC-010 | AI-created drafts use the same domain validations as manual drafts | Shared-service integration test |
| AC-011 | Repeated webhook or API events do not duplicate transactions | Idempotency test |
| AC-012 | Unauthorized users cannot perform restricted actions | RBAC tests |
| AC-012a | A Staff member can perform only the actions for which permissions were granted; revoked permissions take effect on the next request | Permission grant/revoke tests |
| AC-012b | The tenant creator is recorded as owner and assigned Administrator; the last Administrator cannot be removed | Ownership and Administrator-protection tests |
| AC-013 | Approval is recorded before consequential state transition | Workflow tests |
| AC-014 | AI/provider outage does not disable manual ERP entry | Resilience test |
| AC-015 | Audit trace links input, tools, evidence, approval, and resulting order | Trace inspection |
| AC-016 | Reports reflect posted ERP records | Reconciliation test |
| AC-017 | Backup can be restored within agreed recovery objectives | Restore drill |

## 17.2 AI evaluation scenarios

At minimum, evaluate:
1. New customer order with unambiguous catalogue products.
2. Customer nickname with no approved alias.
3. Previously approved alias after application restart.
4. Corrected alias where an old version exists.
5. Multiple similar product variants.
6. Missing quantity or unit.
7. Unknown customer.
8. Insufficient stock.
9. Customer credit hold.
10. Price override request.
11. Duplicate WhatsApp webhook.
12. Tool/database failure and safe retry.
13. Malicious instruction inside order text.
14. Cross-customer alias isolation.
15. Urdu/Roman Urdu mixed-language order.
16. Manual operator correction before approval.

For each scenario, record expected result before execution, observed result, pass/fail, evidence, model configuration, tool calls, latency, and corrective action.

## 17.3 Business workflow test scenarios

- Create customer and product.
- Create sales order manually.
- Approve and fulfil sales order.
- Dispatch stock and verify inventory ledger.
- Generate invoice and record receipt.
- Create purchase order and receive goods.
- Transfer stock between warehouses.
- Record stock adjustment with reason.
- Process customer return and credit note.
- Run customer outstanding and stock reports.

## 17.4 Test levels

- Unit tests for domain rules, calculations, permissions, and state transitions.
- Integration tests for database repositories and external adapters.
- API contract tests.
- End-to-end workflow tests.
- Tenant isolation and authorization tests.
- AI evaluation tests using a versioned labeled dataset.
- Load and resilience tests.
- User acceptance testing with representative distributor operators.

AI quality should be measured separately from ERP transaction correctness. A high extraction score does not excuse a failure in authorization, stock validation, or financial calculation.

---

# 18. Risks, Assumptions, Dependencies, and Open Decisions

## 18.1 Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Incorrect product mapping | Wrong goods may be ordered | Candidate evidence, clarification, operator confirmation, versioned aliases |
| Inaccurate or stale stock | Overselling or failed fulfilment | Inventory ledger, freshness checks, reservations, reconciliation |
| Credit policy bypass | Financial exposure | Deterministic credit service and approval controls |
| Prompt injection | Unsafe tool use | Treat source text as data; tool allowlist and backend permissions |
| Cross-tenant data leakage | Severe privacy/security issue | Mandatory tenant scoping and isolation tests |
| Duplicate webhooks | Duplicate orders/messages | Provider message IDs, idempotency keys, unique constraints |
| LLM provider outage | AI workflow interruption | Queue/retry, manual order workflow, provider adapter |
| Poor Urdu/Roman Urdu interpretation | Increased corrections | Pilot dataset, confidence/ambiguity handling, human review |
| Scope expansion | Delayed MVP | Release priorities and explicit change control |
| Weak master data | Poor AI and ERP results | Data onboarding, catalogue cleanup, validation tools |
| Accounting complexity | Incorrect financial records | Define accounting boundary; involve qualified accounting expertise |
| Integration changes | Channel disruption | Adapter architecture and provider contract tests |

## 18.2 Assumptions

- Initial target customers are small and medium wholesale distributors and related retail businesses in Pakistan.
- The initial high-value workflow is receiving and processing retailer orders, especially via WhatsApp.
- Ordexa is intended to become the operational ERP, not merely an integration layer on top of another ERP.
- Businesses may have different product catalogues, price lists, credit policies, and approval rules.
- The system will support more than one tenant.
- AI model providers may change; the application must use a provider adapter.
- Human review remains required for high-impact or uncertain actions in the initial releases.
- The production database will be relational.
- Exact tax, accounting, retention, and compliance settings require business and professional confirmation.

## 18.3 Open decisions requiring product-owner confirmation

| ID | Decision | Why it matters |
|---|---|---|
| OD-01 | Which distributor segment is the first pilot: medicine, FMCG, general wholesale, or another category? | Determines catalogue, batch/expiry, units, and workflow priorities |
| OD-02 | Is WhatsApp Cloud API the first live channel, or is the pilot manual text intake first? | Determines integration timeline and provider setup |
| OD-03 | Does MVP include full double-entry accounting or operational finance only? | Major data model and scope decision |
| OD-04 | Is multi-branch/multi-warehouse required in the first pilot? | Affects inventory and permission design |
| OD-05 | Which approval rules are configurable by the tenant? | Determines workflow engine complexity |
| OD-06 | Which currencies and tax configurations are required? | Affects pricing, invoicing, and reporting |
| OD-07 | Which model/provider and hosting environment will be used? | Affects latency, cost, privacy, and deployment |
| OD-08 | Are voice notes, images, and PDF order attachments required in the first release? | Adds transcription/OCR and validation requirements |
| OD-09 | Which accounting/payment systems need integration? | Determines adapter contracts |
| OD-10 | What are the data retention, export, and deletion requirements? | Affects privacy and storage architecture |
| OD-11 | What are target pilot user count, order volume, and service availability? | Enables realistic capacity planning |
| OD-12 | Should Ordexa include POS/retail checkout in the initial product? | Materially expands sales and inventory workflows |
| OD-13 | Which permissions should be offered as default permission presets for Staff? | Determines onboarding experience and preset library |

## 18.4 Dependencies

- WhatsApp Business API/provider account and approved business setup, if used.
- LLM provider credentials and data-processing review.
- Hosting, database, object storage, monitoring, and secret management.
- Pilot distributor catalogue, customer records, stock, pricing, and credit policy.
- Business users available for workflow validation.
- Accounting/tax review for financial configuration.
- Security and privacy review before production use.

---

# 19. Recommended Technology Architecture

This section proposes a practical stack. It is not a locked implementation decision.

| Layer | Recommended direction | Notes |
|---|---|---|
| Frontend | React / Next.js with TypeScript | Web ERP interface |
| Backend | Python FastAPI or another typed backend framework | Domain APIs and AI integration |
| Database | PostgreSQL | Authoritative transactional store |
| Cache / short-lived coordination | Redis | Cache, rate limits, job coordination where useful |
| Background jobs | Celery/RQ or a managed queue | AI jobs, webhooks, imports, notifications |
| File storage | S3-compatible object storage | Attachments and generated documents |
| AI orchestration | Provider-neutral coordinator and typed tool registry | Avoid coupling business rules to one LLM |
| Validation | Pydantic/dataclasses or equivalent | Typed contracts and schema validation |
| API documentation | OpenAPI | Contract visibility |
| Testing | Pytest plus frontend/API test tooling | Unit, integration, and end-to-end tests |
| Observability | Structured logs, metrics, traces | Operational visibility |
| Deployment | Docker-based deployment | Reproducible environments |
| CI/CD | Automated tests, migrations, build and deploy pipeline | Controlled release process |

## 19.1 Suggested backend module structure

```text
ordexa/
├── apps/
│   ├── api/
│   ├── webhooks/
│   └── workers/
├── modules/
│   ├── identity/
│   ├── tenants/
│   ├── organization/
│   ├── customers/
│   ├── suppliers/
│   ├── catalogue/
│   ├── pricing/
│   ├── sales/
│   ├── procurement/
│   ├── inventory/
│   ├── fulfilment/
│   ├── finance/
│   ├── credit/
│   ├── returns/
│   ├── reporting/
│   ├── documents/
│   ├── approvals/
│   ├── integrations/
│   └── audit/
├── ai/
│   ├── intake/
│   ├── normalization/
│   ├── extraction/
│   ├── coordinator/
│   ├── tools/
│   ├── resolution/
│   ├── memory/
│   ├── policy/
│   ├── evidence/
│   └── evaluation/
├── shared/
│   ├── database/
│   ├── events/
│   ├── security/
│   ├── errors/
│   ├── config/
│   └── observability/
├── migrations/
├── tests/
├── docs/
├── scripts/
├── .env.example
├── pyproject.toml
└── README.md
```

The frontend can be maintained in a separate application/repository or as a workspace package depending on team workflow.

## 19.2 Domain module boundaries

Each module should expose application services or APIs rather than allowing unrelated modules to manipulate its tables directly. For example:
- Sales requests stock availability from Inventory.
- Sales requests applicable price from Pricing.
- Sales requests credit validation from Credit/Finance.
- AI requests product candidates from Catalogue.
- AI creates drafts through Sales application services.
- Reporting reads approved views or reporting projections.
- Integrations publish events and call application APIs rather than writing transaction tables.

---

# 20. Development Roadmap

## Phase 0 — Product and domain foundation

- Confirm pilot segment and workflows.
- Define tenant, branch, warehouse, user, and permission model.
- Define product, unit, customer, supplier, and pricing data structures.
- Define order and inventory state transitions.
- Create architecture decision records.
- Prepare realistic but authorized/anonymized pilot fixtures.

**Exit criteria:** reviewed domain model, API conventions, and acceptance tests.

## Phase 1 — ERP core and manual workflows

- Authentication and tenant isolation.
- Users, the Administrator and Staff roles, granular permissions, and branches.
- Customer and product management.
- Pricing and unit conversion.
- Manual sales order creation.
- Inventory balances and transaction ledger.
- Basic invoice and customer balance workflow.
- Audit logging.

**Exit criteria:** a user can create a customer, catalogue products, create a validated sales order, and inspect stock and transaction history.

## Phase 2 — AI order intelligence

- Manual text order intake.
- Message normalization and structured extraction.
- Customer/product search tools.
- Approved alias memory and versioning.
- Inventory, pricing, and credit tools.
- Coordinator and decision statuses.
- Clarification and operator review.
- AI trace and evaluation harness.

**Exit criteria:** an ambiguous order can be clarified, an approved alias can be recalled after restart, and an eligible order can become a validated ERP draft.

## Phase 3 — WhatsApp and workflow automation

- WhatsApp Business adapter.
- Webhook verification and deduplication.
- Asynchronous job processing.
- Outbound clarification/acknowledgement under policy.
- Approval inbox and notifications.
- Integration monitoring and retry handling.

**Exit criteria:** a pilot message can be received, traced, interpreted, reviewed, and linked to an ERP order without duplicate processing.

## Phase 4 — Procurement and finance expansion

- Supplier management.
- Purchase orders and goods receipt.
- Warehouse transfers and stock counts.
- Receipts, payments, expenses, and aging.
- Returns and credit notes.
- Expanded dashboards and exports.

**Exit criteria:** core procure-to-stock and order-to-cash workflows are testable end to end.

## Phase 5 — Pilot hardening and scale

- Security review and tenant isolation testing.
- Load and resilience testing.
- Backup and restore drills.
- Data import and onboarding tools.
- User acceptance testing.
- AI quality evaluation on real, authorized, appropriately protected pilot examples.
- Monitoring, support, and release procedures.

**Exit criteria:** documented pilot acceptance, support procedures, and measurable operational baselines.

---

# 21. Definition of Done

A feature is not complete merely because its screen or API exists. It is complete when:

1. Its requirements and permissions are documented.
2. Its domain logic is implemented outside the UI and prompt.
3. Tenant scope is enforced.
4. Input and state transitions are validated.
5. Relevant audit events are recorded.
6. Database migrations and constraints are included.
7. Unit and integration tests pass.
8. Error and retry behavior is defined.
9. UI states include loading, empty, success, and error conditions where applicable.
10. API documentation is updated.
11. Security and privacy implications are reviewed.
12. User acceptance criteria are met.
13. Operational monitoring is available for production-relevant paths.

For AI features, additionally:
- Evaluation examples are versioned.
- Output schemas are validated.
- Tool permissions are enforced outside the model.
- Evidence and decision traces are inspectable.
- Uncertainty and failure paths are tested.
- Human approval behavior is verified.
- Memory retrieval and correction behavior are tested across process restarts.

---

# 22. Glossary

| Term | Definition |
|---|---|
| Tenant | A separate business account and data-isolation boundary |
| Branch | A business operating location |
| Warehouse | A location where inventory is held |
| SKU / Product code | A stable identifier for a catalogue item |
| Variant | A distinguishable form of a product |
| Unit of measure | The unit in which a quantity is expressed |
| Alias | An informal phrase or nickname mapped to a canonical entity |
| Operational memory | Approved, reusable context that may affect future workflows |
| Working memory | Temporary state for the current workflow |
| Evidence | A source record or result supporting a decision |
| Coordinator | AI component that chooses the next allowed investigation/action |
| Tool registry | Typed, permission-checked functions available to the coordinator |
| Idempotency key | Identifier ensuring retries do not repeat the same logical write |
| Draft | A proposed transaction not yet committed through its required approval flow |
| Posted transaction | A finalized transaction according to the relevant domain rules |
| Outbox | Durable record of an event to be delivered asynchronously |
| RBAC | Role-based access control: Ordexa MVP uses two roles (Administrator, Staff) with granular per-user permissions |
| ERP | Enterprise resource planning system |
| Order-to-cash | Sales order through fulfilment, invoicing, and payment collection |
| Procure-to-pay | Purchasing through goods receipt, supplier invoice, and payment |
| AI workflow | A traceable AI-assisted task, separate from the resulting ERP transaction |

---

# 23. Final Product Definition

Ordexa ERP is a modular ERP platform with an integrated AI intelligence layer. Its core system manages authoritative business records and transactions across customers, suppliers, products, pricing, sales, procurement, inventory, fulfilment, finance, and reporting.

Its AI layer accepts informal business communication, interprets the request, retrieves relevant approved context, uses controlled ERP tools to gather evidence, and proposes a safe next action. The system validates all important facts and business rules through deterministic services. Human approval remains in place wherever policy or risk requires it. Approved corrections can be retained as versioned operational memory so future workflows benefit without losing history or weakening data controls.

The OrderWise project provides the reference pattern for the AI order-exception subsystem: one bounded coordinator, typed tools, evidence-responsive decisions, correction-aware memory, approval gates, auditability, and safe retries. Ordexa expands that pattern into a complete ERP product and ensures AI-assisted and manually initiated workflows share the same authoritative domain services.

**The defining principle of Ordexa is therefore: AI understands and assists; ERP services validate and govern; authorized people remain accountable for consequential business decisions.**

---

## Appendix A — Requirements traceability starter

| Requirement group | Primary module | Main verification |
|---|---|---|
| ORG | Tenant/organization | Tenant and branch tests |
| IAM | Identity/access | RBAC and isolation tests |
| CRM-C / CRM-S | Customers/suppliers | CRUD and relationship tests |
| CAT / PRICE | Catalogue/pricing | Unit, variant, and price calculation tests |
| SALE | Sales | Order lifecycle tests |
| CHAN | Channels | Webhook verification and deduplication |
| AI | AI intelligence | Extraction, evidence, memory, and decision tests |
| INV | Inventory | Ledger, transfer, reservation, and reconciliation tests |
| PUR | Procurement | Purchase and goods receipt tests |
| FUL | Fulfilment | Pick/dispatch tests |
| FIN / CREDIT | Finance/credit | Invoice, receipt, balance, and credit tests |
| RET | Returns | Return and credit note tests |
| REP | Reporting | Reconciliation against source records |
| DOC | Documents | Upload, access, and retention tests |
| WF | Approvals | Authorization and state transition tests |
| NFR | Cross-cutting | Security, performance, resilience, and usability tests |

## Appendix B — Decisions not to make implicitly

The engineering team must not silently assume:
- That every tenant uses the same units, product naming, tax, or credit rules.
- That a WhatsApp sender number is globally unique to one customer.
- That the most similar product name is the correct product.
- That a model confidence score is sufficient authorization.
- That stock, price, and credit values from a previous order remain current.
- That a draft is equivalent to an approved or posted transaction.
- That a customer correction should automatically become approved memory.
- That an AI subsystem may bypass a manual workflow's validation.
- That the initial MVP includes a complete accounting, payroll, manufacturing, or POS suite.
- That a local prototype architecture is automatically suitable for production scale.

These decisions must be explicit, documented, and tested.
