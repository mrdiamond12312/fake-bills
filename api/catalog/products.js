"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/@umijs/preset-umi/dist/features/apiRoute/utils.js
var require_utils = __commonJS({
  "node_modules/@umijs/preset-umi/dist/features/apiRoute/utils.js"(exports2, module2) {
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var utils_exports = {};
    __export2(utils_exports, {
      esbuildIgnorePathPrefixPlugin: () => esbuildIgnorePathPrefixPlugin,
      matchApiRoute: () => matchApiRoute2
    });
    module2.exports = __toCommonJS2(utils_exports);
    function esbuildIgnorePathPrefixPlugin() {
      return {
        name: "ignore-path-prefix",
        setup(build) {
          build.onResolve({ filter: /^@fs/ }, (args) => ({
            path: args.path.replace(/^@fs/, "")
          }));
        }
      };
    }
    function matchApiRoute2(apiRoutes2, path) {
      if (path.startsWith("/"))
        path = path.substring(1);
      if (path.startsWith("api/"))
        path = path.substring(4);
      const pathSegments = path.split("/").filter((p) => p !== "");
      if (pathSegments.length === 0 || pathSegments.length === 1 && pathSegments[0] === "api") {
        const route2 = apiRoutes2.find((r) => r.path === "/");
        if (route2)
          return { route: route2, params: {} };
        else
          return void 0;
      }
      const params = {};
      const route = apiRoutes2.find((route2) => {
        const routePathSegments = route2.path.split("/").filter((p) => p !== "");
        if (routePathSegments.length !== pathSegments.length)
          return false;
        for (let i = 0; i < routePathSegments.length; i++) {
          const routePathSegment = routePathSegments[i];
          if (routePathSegment.match(/^\[.*]$/)) {
            params[routePathSegment.substring(1, routePathSegment.length - 1)] = pathSegments[i];
            if (i == routePathSegments.length - 1)
              return true;
            continue;
          }
          if (routePathSegment !== pathSegments[i])
            return false;
          if (i == routePathSegments.length - 1)
            return true;
        }
      });
      if (route)
        return { route, params };
    }
  }
});

// node_modules/@umijs/preset-umi/dist/features/apiRoute/request.js
var require_request = __commonJS({
  "node_modules/@umijs/preset-umi/dist/features/apiRoute/request.js"(exports2, module2) {
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var request_exports = {};
    __export2(request_exports, {
      default: () => request_default,
      parseMultipart: () => parseMultipart,
      parseUrlEncoded: () => parseUrlEncoded
    });
    module2.exports = __toCommonJS2(request_exports);
    var import_utils = require_utils();
    var UmiApiRequest3 = class {
      constructor(req, apiRoutes2) {
        this._params = {};
        this._body = null;
        this._req = req;
        const m = (0, import_utils.matchApiRoute)(apiRoutes2, this.pathName || "");
        if (m)
          this._params = m.params;
      }
      get params() {
        return this._params;
      }
      get body() {
        return this._body;
      }
      get headers() {
        return this._req.headers;
      }
      get method() {
        return this._req.method;
      }
      get query() {
        var _a, _b;
        return ((_b = (_a = this._req.url) == null ? void 0 : _a.split("?")[1]) == null ? void 0 : _b.split("&").reduce((acc, cur) => {
          const [key, value] = cur.split("=");
          const k = acc[key];
          if (k) {
            if (k instanceof Array) {
              k.push(value);
            } else {
              acc[key] = [k, value];
            }
          } else {
            acc[key] = value;
          }
          return acc;
        }, {})) || {};
      }
      get cookies() {
        var _a;
        return (_a = this._req.headers.cookie) == null ? void 0 : _a.split(";").reduce((acc, cur) => {
          const [key, value] = cur.split("=");
          acc[key.trim()] = value;
          return acc;
        }, {});
      }
      get url() {
        return this._req.url;
      }
      get pathName() {
        var _a;
        return (_a = this._req.url) == null ? void 0 : _a.split("?")[0];
      }
      readBody() {
        if (this._req.headers["content-length"] === "0") {
          return Promise.resolve();
        }
        return new Promise((resolve, reject) => {
          let body = [];
          this._req.on("data", (chunk) => {
            body.push(chunk);
          });
          this._req.on("end", () => {
            var _a, _b;
            const bodyBuffer = Buffer.concat(body);
            switch ((_a = this._req.headers["content-type"]) == null ? void 0 : _a.split(";")[0]) {
              case "application/json":
                try {
                  this._body = JSON.parse(bodyBuffer.toString());
                } catch (e) {
                  this._body = body;
                }
                break;
              case "multipart/form-data":
                const boundary = (_b = this.headers["content-type"]) == null ? void 0 : _b.split("boundary=")[1];
                if (!boundary) {
                  this._body = body;
                  break;
                }
                this._body = parseMultipart(bodyBuffer, boundary);
                break;
              case "application/x-www-form-urlencoded":
                this._body = parseUrlEncoded(bodyBuffer.toString());
                break;
              default:
                this._body = body;
                break;
            }
            resolve();
          });
          this._req.on("error", reject);
        });
      }
    };
    function parseMultipart(body, boundary) {
      const hexBoundary = Buffer.from(`--${boundary}`, "utf-8").toString("hex");
      return body.toString("hex").split(hexBoundary).reduce((acc, cur) => {
        var _a, _b;
        const [hexMeta, hexValue] = cur.split(
          Buffer.from("\r\n\r\n").toString("hex")
        );
        const meta = Buffer.from(hexMeta, "hex").toString("utf-8");
        const name = (_a = meta.split('name="')[1]) == null ? void 0 : _a.split('"')[0];
        if (!name)
          return acc;
        const fileName = (_b = meta.split('filename="')[1]) == null ? void 0 : _b.split('"')[0];
        if (fileName) {
          const fileBufferBeforeTrim = Buffer.from(hexValue, "hex");
          const fileBuffer = fileBufferBeforeTrim.slice(
            0,
            fileBufferBeforeTrim.byteLength - 2
          );
          const contentType = meta.split("Content-Type: ")[1];
          acc[name] = {
            fileName,
            data: fileBuffer,
            contentType
          };
          return acc;
        }
        const valueBufferBeforeTrim = Buffer.from(hexValue, "hex");
        const valueBuffer = valueBufferBeforeTrim.slice(
          0,
          valueBufferBeforeTrim.byteLength - 2
        );
        acc[name] = valueBuffer.toString("utf-8");
        return acc;
      }, {});
    }
    function parseUrlEncoded(body) {
      return body.split("&").reduce((acc, cur) => {
        const [key, value] = cur.split("=");
        acc[key] = decodeURIComponent(value);
        return acc;
      }, {});
    }
    var request_default = UmiApiRequest3;
  }
});

// node_modules/@umijs/preset-umi/dist/features/apiRoute/response.js
var require_response = __commonJS({
  "node_modules/@umijs/preset-umi/dist/features/apiRoute/response.js"(exports2, module2) {
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var response_exports = {};
    __export2(response_exports, {
      default: () => response_default
    });
    module2.exports = __toCommonJS2(response_exports);
    var UmiApiResponse3 = class {
      constructor(res) {
        this._res = res;
      }
      status(statusCode) {
        this._res.statusCode = statusCode;
        return this;
      }
      header(key, value) {
        this._res.setHeader(key, value);
        return this;
      }
      setCookie(key, value) {
        this._res.setHeader("Set-Cookie", `${key}=${value}; path=/`);
        return this;
      }
      end(data) {
        this._res.end(data);
        return this;
      }
      text(data) {
        this._res.setHeader("Content-Type", "text/plain; charset=utf-8");
        this._res.end(data);
        return this;
      }
      html(data) {
        this._res.setHeader("Content-Type", "text/html; charset=utf-8");
        this._res.end(data);
        return this;
      }
      json(data) {
        this._res.setHeader("Content-Type", "application/json");
        this._res.end(JSON.stringify(data));
        return this;
      }
    };
    var response_default = UmiApiResponse3;
  }
});

// node_modules/@umijs/preset-umi/dist/features/apiRoute/index.js
var require_apiRoute = __commonJS({
  "node_modules/@umijs/preset-umi/dist/features/apiRoute/index.js"(exports2, module2) {
    var __create2 = Object.create;
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __getProtoOf2 = Object.getPrototypeOf;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toESM2 = (mod, isNodeMode, target) => (target = mod != null ? __create2(__getProtoOf2(mod)) : {}, __copyProps2(
      // If the importer is in node compatibility mode or this is not an ESM
      // file that has been converted to a CommonJS file using a Babel-
      // compatible transform (i.e. "__esModule" has not been set), then set
      // "default" to the CommonJS "module.exports" for node compatibility.
      isNodeMode || !mod || !mod.__esModule ? __defProp2(target, "default", { value: mod, enumerable: true }) : target,
      mod
    ));
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var apiRoute_exports = {};
    __export2(apiRoute_exports, {
      UmiApiRequest: () => import_request.default,
      UmiApiResponse: () => import_response.default,
      matchApiRoute: () => import_utils.matchApiRoute
    });
    module2.exports = __toCommonJS2(apiRoute_exports);
    var import_request = __toESM2(require_request());
    var import_response = __toESM2(require_response());
    var import_utils = require_utils();
  }
});

// src/.umi/api/catalog/products.ts
var products_exports = {};
__export(products_exports, {
  default: () => products_default2
});
module.exports = __toCommonJS(products_exports);

// src/.umi/api/_middlewares.ts
var middlewares_default = async (req, res, next) => {
  next();
};

// src/components/Bills/helpers/calc.ts
var stripDiacritics = (text = "") => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");

// src/const/catalog.ts
var BUILT_IN_CATALOG = [
  { title: "N\u01B0\u1EDBc su\u1ED1i tinh khi\u1EBFt 500ml", barcode: "8930000000017", price: 7e3, unit: "Chai" },
  { title: "N\u01B0\u1EDBc su\u1ED1i tinh khi\u1EBFt 1.5L", barcode: "8930000000024", price: 12e3, unit: "Chai" },
  { title: "M\xEC \u0103n li\u1EC1n v\u1ECB t\xF4m chua cay 75g", barcode: "8930000000031", price: 4500, unit: "G\xF3i" },
  { title: "M\xEC tr\u1ED9n v\u1ECB b\xF2 sa t\u1EBF 85g", barcode: "8930000000048", price: 8500, unit: "G\xF3i" },
  { title: "Ch\xE1o \u0103n li\u1EC1n v\u1ECB g\xE0 50g", barcode: "8930000000055", price: 4e3, unit: "G\xF3i" },
  {
    title: "S\u1EEFa t\u01B0\u01A1i ti\u1EC7t tr\xF9ng c\xF3 \u0111\u01B0\u1EDDng 180ml",
    barcode: "8930000000062",
    price: 8e3,
    unit: "H\u1ED9p"
  },
  { title: "S\u1EEFa chua u\u1ED1ng v\u1ECB d\xE2u 110ml", barcode: "8930000000079", price: 6500, unit: "Chai" },
  { title: "Tr\xE0 xanh kh\xF4ng \u0111\u1ED9 455ml", barcode: "8930000000086", price: 1e4, unit: "Chai" },
  { title: "N\u01B0\u1EDBc ng\u1ECDt c\xF3 ga lon 320ml", barcode: "8930000000093", price: 13e3, unit: "Lon" },
  { title: "C\xE0 ph\xEA s\u1EEFa \u0111\xE1 lon 235ml", barcode: "8930000000109", price: 15e3, unit: "Lon" },
  { title: "B\xE1nh quy b\u01A1 h\u1ED9p thi\u1EBFc 454g", barcode: "8930000000116", price: 119e3, unit: "H\u1ED9p" },
  { title: "B\xE1nh x\u1ED1p ph\xF4 mai 150g", barcode: "8930000000123", price: 25e3, unit: "G\xF3i" },
  { title: "B\xE1nh b\xF4ng lan kem s\u1EEFa 45g", barcode: "8930000000130", price: 19e3, unit: "G\xF3i" },
  { title: "K\u1EB9o tr\xE1i c\xE2y h\u1ED7n h\u1EE3p 98g", barcode: "8930000000147", price: 35e3, unit: "G\xF3i" },
  { title: "Snack khoai t\xE2y v\u1ECB t\u1EF1 nhi\xEAn 52g", barcode: "8930000000154", price: 12e3, unit: "G\xF3i" },
  { title: "G\u1EA1o th\u01A1m t\xFAi 5kg", barcode: "8930000000161", price: 139e3, unit: "T\xFAi" },
  { title: "D\u1EA7u \u0103n \u0111\u1EADu n\xE0nh 1L", barcode: "8930000000178", price: 52e3, unit: "Chai" },
  { title: "N\u01B0\u1EDBc m\u1EAFm c\xE1 c\u01A1m 500ml", barcode: "8930000000185", price: 38e3, unit: "Chai" },
  { title: "N\u01B0\u1EDBc t\u01B0\u01A1ng \u0111\u1EADu n\xE0nh 250ml", barcode: "8930000000192", price: 15500, unit: "Chai" },
  { title: "\u0110\u01B0\u1EDDng tinh luy\u1EC7n 1kg", barcode: "8930000000208", price: 27e3, unit: "G\xF3i" },
  { title: "Tr\u1EE9ng g\xE0 h\u1ED9p 10 qu\u1EA3", barcode: "8930000000215", price: 32e3, unit: "H\u1ED9p" },
  { title: "Th\u1ECBt heo xay 300g", barcode: "8930000000222", price: 45900, unit: "Khay" },
  { title: "Rau mu\u1ED1ng 500g", barcode: "8930000000239", price: 11900, unit: "B\xF3" },
  { title: "Chu\u1ED1i gi\xE0 nam m\u1EF9 1kg", barcode: "8930000000246", price: 29900, unit: "Kg" },
  { title: "T\xE1o \u0111\u1ECF nh\u1EADp kh\u1EA9u 1kg", barcode: "8930000000253", price: 79e3, unit: "Kg" },
  { title: "Kem \u0111\xE1nh r\u0103ng b\u1EA1c h\xE0 180g", barcode: "8930000000260", price: 36e3, unit: "Tu\xFDp" },
  { title: "D\u1EA7u g\u1ED9i s\u1EA1ch g\xE0u 650ml", barcode: "8930000000277", price: 159e3, unit: "Chai" },
  { title: "N\u01B0\u1EDBc r\u1EEDa ch\xE9n h\u01B0\u01A1ng chanh 750g", barcode: "8930000000284", price: 29500, unit: "Chai" },
  { title: "Kh\u0103n gi\u1EA5y r\xFAt 180 t\u1EDD", barcode: "8930000000291", price: 18e3, unit: "G\xF3i" },
  { title: "T\xFAi gi\u1EA5y nh\u1ECF", barcode: "8930000000307", price: 2e3, unit: "C\xE1i" }
];

// src/api/catalog/products.ts
var fold = (text) => stripDiacritics(text).toLowerCase();
async function products_default(req, res) {
  const keyword = fold(String(req.query.keyword ?? ""));
  const products = BUILT_IN_CATALOG.map((product, index) => ({
    ...product,
    id: `built-in:${index}`,
    source: "built-in"
  })).filter(
    (product) => !keyword || fold(product.title).includes(keyword) || product.barcode.includes(keyword)
  );
  res.status(200).json(products);
}

// src/.umi/api/catalog/products.ts
var import_apiRoute = __toESM(require_apiRoute());
var apiRoutes = [{ "path": "catalog/products", "id": "catalog/products", "file": "catalog/products.ts", "absPath": "/catalog/products", "__content": "import type { UmiApiRequest, UmiApiResponse } from '@umijs/max';\r\n\r\nimport { stripDiacritics } from '@/components/Bills/helpers/calc';\r\nimport { BUILT_IN_CATALOG } from '@/const/catalog';\r\n\r\nconst fold = (text: string) => stripDiacritics(text).toLowerCase();\r\n\r\n/** GET /api/catalog/products?keyword= \u2014 built-in sample products */\r\nexport default async function (req: UmiApiRequest, res: UmiApiResponse) {\r\n  const keyword = fold(String(req.query.keyword ?? ''));\r\n  const products: API.TCatalogProduct[] = BUILT_IN_CATALOG.map((product, index) => ({\r\n    ...product,\r\n    id: `built-in:${index}`,\r\n    source: 'built-in',\r\n  })).filter(\r\n    (product) =>\r\n      !keyword || fold(product.title).includes(keyword) || product.barcode.includes(keyword),\r\n  );\r\n  res.status(200).json(products);\r\n}\r\n" }, { "path": "bills/render", "id": "bills/render", "file": "bills/render.ts", "absPath": "/bills/render", "__content": "import type { UmiApiRequest, UmiApiResponse } from '@umijs/max';\r\n\r\nimport type { TDeepPartialBill } from '@/components/Bills/helpers/normalize';\r\nimport { BILL_TEMPLATES } from '@/components/Bills/registry';\r\nimport { billFromQuery, mergeBill } from '@/utils/bill-query';\r\nimport { renderBill } from '@/utils/render-bill';\r\n\r\nconst MAX_ITEMS = 200;\r\n\r\ntype TRenderInput = TDeepPartialBill & { scale?: string | number; format?: string };\r\n\r\nconst decodePayload = (payload: string) =>\r\n  JSON.parse(\r\n    Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf-8'),\r\n  );\r\n\r\n// umi's `req.query` splits the raw URL without decoding it (accents, spaces, JSON break)\r\nconst searchParamsOf = (req: UmiApiRequest) =>\r\n  new URL(req.url ?? '', 'http://localhost').searchParams;\r\n\r\n/**\r\n * Legacy shortcuts, kept so old links still work:\r\n *   template, vat, seed, language (vi|en), name, logo (image URL), cashier, invoice, billId,\r\n *   qr, barcode, items (JSON array)\r\n */\r\nconst fromShortcuts = (params: URLSearchParams): TDeepPartialBill => {\r\n  const get = (key: string) => params.get(key) || undefined;\r\n  const items = get('items');\r\n  const language = get('language');\r\n  return {\r\n    ...(get('template') ? { templateId: get('template') } : {}),\r\n    store: {\r\n      ...(get('name') ? { name: get('name') } : {}),\r\n      ...(get('logo') ? { logoUrl: get('logo') } : {}),\r\n    },\r\n    transaction: {\r\n      ...(get('cashier') ? { cashier: get('cashier') } : {}),\r\n      ...(get('invoice') ? { invoiceNo: get('invoice') } : {}),\r\n      ...(get('billId') ? { billId: get('billId') } : {}),\r\n    },\r\n    tax: get('vat') ? { vatRate: Number(get('vat')) } : {},\r\n    display: {\r\n      ...(get('seed') ? { seed: get('seed') } : {}),\r\n      ...(get('qr') ? { qrText: get('qr') } : {}),\r\n      ...(get('barcode') ? { barcodeText: get('barcode') } : {}),\r\n      ...(language === 'en' || language === 'vi' ? { language } : {}),\r\n    },\r\n    ...(items ? { items: JSON.parse(items) } : {}),\r\n  };\r\n};\r\n\r\n/**\r\n * GET takes everything POST does, in two ways: `data` (the POST body as URL-encoded JSON) or\r\n * dotted params (`templateId=\u2026&store.name=\u2026&items.0.title=\u2026`, what \"Copy API link\" builds).\r\n * Later layers win: `payload` (legacy base64url JSON) \u2192 `data` \u2192 legacy shortcuts \u2192 dotted params.\r\n */\r\nconst fromQuery = (params: URLSearchParams): TRenderInput => {\r\n  const get = (key: string) => params.get(key) || undefined;\r\n  const payload = get('payload');\r\n  const data = get('data');\r\n  const layers: TRenderInput[] = [\r\n    payload ? decodePayload(payload) : {},\r\n    // URLSearchParams has already percent-decoded it\r\n    data ? JSON.parse(data) : {},\r\n    fromShortcuts(params),\r\n    billFromQuery(params) ?? {},\r\n  ];\r\n  const merged = layers.reduce<TRenderInput>((acc, layer) => mergeBill(acc, layer), {});\r\n  return {\r\n    ...merged,\r\n    scale: get('scale') ?? merged.scale,\r\n    format: get('format') ?? merged.format,\r\n  };\r\n};\r\n\r\n/**\r\n * GET|POST /api/bills/render \u2192 image/png (or image/svg+xml with format=svg)\r\n * GET /api/bills/render?list=templates \u2192 available template ids\r\n */\r\nexport default async function (req: UmiApiRequest, res: UmiApiResponse) {\r\n  try {\r\n    const params = searchParamsOf(req);\r\n    if (params.get('list') === 'templates') {\r\n      res.status(200).json(\r\n        BILL_TEMPLATES.map(({ id, name, description, printerStyle, fields }) => ({\r\n          id,\r\n          name,\r\n          description,\r\n          printerStyle,\r\n          fields,\r\n        })),\r\n      );\r\n      return;\r\n    }\r\n\r\n    let input: TRenderInput;\r\n    if (req.method === 'POST') {\r\n      // umi has already read the body before calling the handler\r\n      input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};\r\n    } else {\r\n      input = fromQuery(params);\r\n    }\r\n\r\n    if ((input.items?.length ?? 0) > MAX_ITEMS) {\r\n      res.status(400).json({ message: `At most ${MAX_ITEMS} items per bill.` });\r\n      return;\r\n    }\r\n\r\n    const { scale, format, ...bill } = input;\r\n    const result = await renderBill(bill, {\r\n      scale: Number(scale) || undefined,\r\n      format: format === 'svg' ? 'svg' : 'png',\r\n    });\r\n\r\n    res\r\n      .status(200)\r\n      .header('Content-Type', result.contentType)\r\n      .header('Cache-Control', 'no-store')\r\n      .header('X-Bill-Template', result.data.templateId)\r\n      .header('X-Bill-Seed', String(result.data.display.seed))\r\n      .end(result.body);\r\n  } catch (error: any) {\r\n    res.status(400).json({ message: error?.message ?? 'Render failed' });\r\n  }\r\n}\r\n" }, { "path": "image-proxy", "id": "image-proxy", "file": "image-proxy.ts", "absPath": "/image-proxy", "__content": "import type { UmiApiRequest, UmiApiResponse } from '@umijs/max';\n\nconst MAX_BYTES = 10 * 1024 * 1024;\nconst PRIVATE_HOST =\n  /^(localhost|0\\.0\\.0\\.0|127\\.|10\\.|192\\.168\\.|169\\.254\\.|172\\.(1[6-9]|2\\d|3[01])\\.|\\[?::1\\]?$|\\[?f[cd])/i;\n\n/**\n * GET /api/image-proxy?url= \u2014 re-serves a remote image from our own origin.\n * html-to-image (projector texture, PNG export) has to read the logo's pixels,\n * which the browser blocks for hosts that don't send Access-Control-Allow-Origin.\n */\nexport default async function (req: UmiApiRequest, res: UmiApiResponse) {\n  let target: URL;\n  try {\n    // req.query leaves values percent-encoded, so read the decoded param from the raw URL\n    const search = String(req.url ?? '').split('?')[1] ?? '';\n    target = new URL(new URLSearchParams(search).get('url') ?? '');\n  } catch {\n    res.status(400).json({ message: 'Invalid url' });\n    return;\n  }\n  if (!/^https?:$/.test(target.protocol) || PRIVATE_HOST.test(target.hostname)) {\n    res.status(400).json({ message: 'Only public http(s) URLs are allowed' });\n    return;\n  }\n\n  try {\n    const upstream = await fetch(target, { redirect: 'follow' });\n    const contentType = upstream.headers.get('content-type') ?? '';\n    if (!upstream.ok || !contentType.startsWith('image/')) {\n      res.status(502).json({ message: `Upstream returned ${upstream.status} ${contentType}` });\n      return;\n    }\n    const body = Buffer.from(await upstream.arrayBuffer());\n    if (body.length > MAX_BYTES) {\n      res.status(413).json({ message: `Image is larger than ${MAX_BYTES / 1024 / 1024} MB` });\n      return;\n    }\n    res\n      .status(200)\n      .header('Content-Type', contentType)\n      .header('Cache-Control', 'public, max-age=86400')\n      .header('Access-Control-Allow-Origin', '*')\n      .end(body);\n  } catch (error: any) {\n    res.status(502).json({ message: error?.message ?? 'Fetch failed' });\n  }\n}\n" }, { "path": "invoice", "id": "invoice", "file": "invoice.ts", "absPath": "/invoice", "__content": "import type { UmiApiRequest, UmiApiResponse } from '@umijs/max';\r\n\r\nimport { decodeInvoiceCode } from '@/components/Bills/helpers/invoice-link';\r\nimport { buildInvoicePage } from '@/utils/invoice-page';\r\n\r\nconst MAX_ITEMS = 200;\r\n\r\n/** GET /api/invoice?c=<code> \u2192 the SAMPLE invoice-details page a receipt QR opens. */\r\nexport default async function (req: UmiApiRequest, res: UmiApiResponse) {\r\n  const code = new URL(req.url ?? '', 'http://localhost').searchParams.get('c') ?? '';\r\n  try {\r\n    const bill = decodeInvoiceCode(code);\r\n    if ((bill.items?.length ?? 0) > MAX_ITEMS) throw new Error('Too many items');\r\n    res\r\n      .status(200)\r\n      .header('Content-Type', 'text/html; charset=utf-8')\r\n      .header('X-Robots-Tag', 'noindex, nofollow')\r\n      .header('Cache-Control', 'public, max-age=86400')\r\n      .end(buildInvoicePage(bill));\r\n  } catch {\r\n    res.status(404).header('Content-Type', 'text/plain; charset=utf-8').end('Invoice not found');\r\n  }\r\n}\r\n" }];
var products_default2 = async (req, res) => {
  const umiReq = new import_apiRoute.UmiApiRequest(req, apiRoutes);
  await umiReq.readBody();
  const umiRes = new import_apiRoute.UmiApiResponse(res);
  await new Promise((resolve) => middlewares_default(umiReq, umiRes, resolve));
  await products_default(umiReq, umiRes);
};
