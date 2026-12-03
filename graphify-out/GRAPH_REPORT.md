# Graph Report - fake-bills  (2026-12-03)

## Corpus Check
- Corpus is ~43,992 words - fits in a single context window. You may not need a graph.

## Summary
- 737 nodes · 1922 edges · 34 communities (23 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 118,653 input · 0 output

## Community Hubs (Navigation)
- Catalog Products & Fonts
- API Docs Playground
- Form Inputs & Bill IDs
- Render API Input Parsing
- Bill Renderer & Totals
- Dev Tooling Dependencies
- Architecture Docs & License
- Catalog Import
- Umi App Config
- Runtime Dependencies
- TypeScript Config
- npm Scripts
- 3D Projector
- Templates & Font Faces
- pnpm Workspace
- Asset Module Typings
- Vercel Deploy Config
- Bill Item Keys
- Cypress TS Config
- Storybook Webpack
- Catalog Types
- Tailwind Spacing
- Cypress Config
- Favicon & Brand Teal
- Storybook Preview
- cross-env
- husky
- postcss
- Project Structure Doc

## God Nodes (most connected - your core abstractions)
1. `react` - 55 edges
2. `antd` - 46 edges
3. `formatMoney()` - 29 edges
4. `@umijs/max` - 28 edges
5. `formatDateTime()` - 28 edges
6. `Text()` - 27 edges
7. `Logo()` - 25 edges
8. `Cells()` - 24 edges
9. `Wordmark()` - 24 edges
10. `react-hook-form` - 23 edges

## Surprising Connections (you probably didn't know these)
- `SIL Open Font License 1.1 (Inconsolata)` --conceptually_related_to--> `Receipt fonts registry (fonts.ts, public/fonts)`  [INFERRED]
  public/fonts/OFL.txt → REFERENCE.md
- `renderBill()` --indirect_call--> `BillRenderer()`  [INFERRED]
  src/utils/render-bill/index.ts → src/components/Bills/BillRenderer.tsx
- `10 store templates (circle-k, go-tops, aeon, ...)` --references--> `TBillTemplate (fields, catalogAccounts, itemCode, defaults)`  [INFERRED]
  README.md → REFERENCE.md
- `fold()` --calls--> `stripDiacritics()`  [EXTRACTED]
  src/api/catalog/products.ts → src/components/Bills/helpers/calc.ts
- `rootContainer()` --calls--> `ThemeProvider()`  [EXTRACTED]
  src/app.tsx → src/components/ThemeProvider/index.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Server render flow (API -> normalize -> BillRenderer -> satori/resvg -> watermark)** — reference_render_api, reference_normalizebilldata, reference_billrenderer, reference_tosatoritree, reference_satori_resvg_pipeline, reference_resolvewatermark [EXTRACTED 1.00]
- **Ways a bill is encoded (POST JSON, GET data, dotted params, page link, legacy)** — reference_billrenderrequest, reference_get_data_param, reference_dotted_params, reference_shareable_page_links, reference_legacy_params [EXTRACTED 1.00]
- **Template definition contract (TBillTemplate, registry, primitives, fonts, bill ID)** — reference_tbilltemplate, reference_bill_templates_registry, reference_print_primitives, reference_fonts, reference_bill_id [INFERRED 0.85]

## Communities (34 total, 11 thin omitted)

### Community 0 - "Catalog Products & Fonts"
Cohesion: 0.12
Nodes (65): fold(), FONT_ID, archivoNarrow, arimo, ibmPlexMono, inconsolataCondensed, openSans, robotoCondensed (+57 more)

### Community 1 - "API Docs Playground"
Cohesion: 0.06
Nodes (63): BILL_TEMPLATES, API_BODY_STORAGE_KEY, API_CLIENT_LANGUAGE_STORAGE_KEY, BILL_RENDER_API, DEFAULT_VAT_RATE, CodeBlock(), TCodeBlock, TCodeFile (+55 more)

### Community 2 - "Form Inputs & Bill IDs"
Cohesion: 0.09
Nodes (49): @ant-design/icons, antd, classnames, react, react-hook-form, @umijs/max, getFontPreset(), checkBillId() (+41 more)

### Community 3 - "Render API Input Parsing"
Cohesion: 0.06
Nodes (57): lodash@^4.18.1, lodash, decodePayload(), fromQuery(), fromShortcuts(), TRenderInput, resolveBillView(), FONT_PRESETS (+49 more)

### Community 4 - "Bill Renderer & Totals"
Cohesion: 0.06
Nodes (45): BillRenderer(), TBillRendererProps, calculateTotals(), clampItemTitles(), toNumber(), generateBillCodes(), randomTaxAuthorityCode(), svgToDataUrl() (+37 more)

### Community 5 - "Dev Tooling Dependencies"
Cohesion: 0.05
Nodes (57): browserslist, description, devDependencies, autoprefixer@^10.6.1, eslint@^8.35.0, eslint-import-resolver-typescript@^4.4.5, eslint-plugin-import@^2.32.0, lint-staged@^10.5.4 (+49 more)

### Community 6 - "Architecture Docs & License"
Cohesion: 0.05
Nodes (45): The Inconsolata Project Authors, SIL Open Font License 1.1 (Inconsolata), Bill Composer (form, products, tax, language), Draft auto-save to localStorage, Receipt Lab (README), 10 store templates (circle-k, go-tops, aeon, ...), Tests: Storybook + Cypress smoke spec, Adding a template procedure (+37 more)

### Community 7 - "Catalog Import"
Cohesion: 0.10
Nodes (35): CatalogImport(), fold(), itemCodeFor(), renderOption(), useCatalogOptions(), CATALOG_IMPORTED, CATALOG_PRODUCTS, buildCatalogSheet() (+27 more)

### Community 8 - "Umi App Config"
Cohesion: 0.10
Nodes (23): Settings, @ant-design/cssinjs@1.24.0, @ant-design/pro-components@^2.8.10, @ant-design/cssinjs, @ant-design/pro-components, proToken, px2rem, rootContainer() (+15 more)

### Community 9 - "Runtime Dependencies"
Cohesion: 0.06
Nodes (31): dependencies, @ant-design/icons@^5.6.1, antd@^5.29.3, bwip-js@^4.11.4, classnames@^2.5.1, dayjs@^1.11.23, framer-motion@11.18.2, highlight.js@11.11.1 (+23 more)

### Community 10 - "TypeScript Config"
Cohesion: 0.08
Nodes (24): compilerOptions, allowImportingTsExtensions, allowJs, allowSyntheticDefaultImports, baseUrl, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames (+16 more)

### Community 11 - "npm Scripts"
Cohesion: 0.10
Nodes (20): scripts, build, build-storybook, cypress:open, cypress:run, dev, lint, lint:fix (+12 more)

### Community 12 - "3D Projector"
Cohesion: 0.19
Nodes (16): html-to-image@^1.11.13, three@0.164.1, html-to-image, three, BACKGROUND_PRESETS, between(), DEFAULT_PROJECTOR_SETTINGS, randomProjectorSettings() (+8 more)

### Community 13 - "Templates & Font Faces"
Cohesion: 0.12
Nodes (16): BillFontFaces(), buildFontFaceCss(), Aeon, AeonCitimart, CircleK, Coopmart, Emart, FamilyMart (+8 more)

### Community 14 - "pnpm Workspace"
Cohesion: 0.14
Nodes (13): allowBuilds, core-js, core-js-pure, cypress, es5-ext, esbuild, @parcel/watcher, @swc/core (+5 more)

### Community 15 - "Asset Module Typings"
Cohesion: 0.14
Nodes (13): *.bmp, *.css, *.gif, *.jpeg, *.jpg, *.less, *.png, *.sass (+5 more)

### Community 16 - "Vercel Deploy Config"
Cohesion: 0.20
Nodes (9): includeFiles, build, env, buildCommand, ENABLE_FILE_SYSTEM_API, functions, api/bills/render.js, installCommand (+1 more)

### Community 17 - "Bill Item Keys"
Cohesion: 0.29
Nodes (7): BILL_ITEM_KEY, barcode, discount, quantity, title, unit, unitPrice

### Community 18 - "Cypress TS Config"
Cohesion: 0.33
Nodes (5): compilerOptions, lib, target, types, include

### Community 19 - "Storybook Webpack"
Cohesion: 0.40
Nodes (3): tsconfig-paths-webpack-plugin@^4.2.0, tsconfig-paths-webpack-plugin, config

### Community 20 - "Catalog Types"
Cohesion: 0.40
Nodes (4): API, TCatalogProduct, TCatalogSource, TImportedCatalog

### Community 21 - "Tailwind Spacing"
Cohesion: 0.67
Nodes (3): pxToRem(), spacing, SPACING_PX

### Community 23 - "Favicon & Brand Teal"
Cohesion: 0.67
Nodes (3): favicon.svg (Receipt Lab app icon), Brand Teal #286E6C, Teal Receipt Icon (zigzag torn bottom edge, three white text lines)

## Knowledge Gaps
- **41 isolated node(s):** `inconsolataCondensed`, `vt323`, `ibmPlexMono`, `robotoCondensed`, `arimo` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 226 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Form Inputs & Bill IDs` to `Catalog Products & Fonts`, `API Docs Playground`, `Render API Input Parsing`, `Bill Renderer & Totals`, `Dev Tooling Dependencies`, `Catalog Import`, `Umi App Config`, `Runtime Dependencies`, `3D Projector`, `Templates & Font Faces`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **What connects `inconsolataCondensed`, `vt323`, `ibmPlexMono` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Catalog Products & Fonts` be split into smaller, more focused modules?**
  _Cohesion score 0.12195121951219512 - nodes in this community are weakly interconnected._
- **Should `API Docs Playground` be split into smaller, more focused modules?**
  _Cohesion score 0.06278538812785388 - nodes in this community are weakly interconnected._
- **Should `Form Inputs & Bill IDs` be split into smaller, more focused modules?**
  _Cohesion score 0.09350547730829421 - nodes in this community are weakly interconnected._
- **Should `Render API Input Parsing` be split into smaller, more focused modules?**
  _Cohesion score 0.06223358908780904 - nodes in this community are weakly interconnected._
- **Should `Bill Renderer & Totals` be split into smaller, more focused modules?**
  _Cohesion score 0.06120218579234973 - nodes in this community are weakly interconnected._