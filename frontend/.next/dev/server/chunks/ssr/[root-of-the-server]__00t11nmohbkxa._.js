module.exports = [
"[next]/root-params/locale.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "locale",
    ()=>locale
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$request$2f$root$2d$params$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/request/root-params.js [app-rsc] (ecmascript)");
;
function locale() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$request$2f$root$2d$params$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getRootParam"])('locale');
}
}),
"[project]/src/app/[locale]/layout.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RootLayout,
    "generateMetadata",
    ()=>generateMetadata,
    "generateStaticParams",
    ()=>generateStaticParams
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$server$2f$NextIntlClientProviderServer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__NextIntlClientProvider$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-server/NextIntlClientProviderServer.js [app-rsc] (ecmascript) <export default as NextIntlClientProvider>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$server$2f$react$2d$server$2f$getLocale$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__getLocale$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/server/react-server/getLocale.js [app-rsc] (ecmascript) <export default as getLocale>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$server$2f$react$2d$server$2f$getTranslations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__getTranslations$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/server/react-server/getTranslations.js [app-rsc] (ecmascript) <export default as getTranslations>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$routing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/routing.ts [app-rsc] (ecmascript)");
;
;
;
;
;
function generateStaticParams() {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$routing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["routing"].locales.map((locale)=>({
            locale
        }));
}
async function generateMetadata() {
    const t = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$server$2f$react$2d$server$2f$getTranslations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__getTranslations$3e$__["getTranslations"])("common");
    return {
        title: t("appName"),
        description: t("appDescription")
    };
}
async function RootLayout({ children }) {
    const locale = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$server$2f$react$2d$server$2f$getLocale$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__getLocale$3e$__["getLocale"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("html", {
        lang: locale,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("body", {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$server$2f$NextIntlClientProviderServer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__NextIntlClientProvider$3e$__["NextIntlClientProvider"], {
                children: children
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/layout.tsx",
                lineNumber: 26,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/app/[locale]/layout.tsx",
            lineNumber: 25,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/app/[locale]/layout.tsx",
        lineNumber: 24,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/app/[locale]/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/[locale]/layout.tsx [app-rsc] (ecmascript)"));
}),
"[project]/src/i18n/config.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 지원 언어 및 기본 언어 설정
__turbopack_context__.s([
    "defaultLocale",
    ()=>defaultLocale,
    "locales",
    ()=>locales
]);
const locales = [
    "ko",
    "ja",
    "en"
];
const defaultLocale = "ko";
}),
"[project]/src/i18n/request.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
// 요청별 언어 및 번역 파일 로딩
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$use$2d$intl$2f$dist$2f$esm$2f$development$2f$core$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/use-intl/dist/esm/development/core.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$server$2f$react$2d$server$2f$getRequestConfig$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__getRequestConfig$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/server/react-server/getRequestConfig.js [app-rsc] (ecmascript) <export default as getRequestConfig>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$next$5d2f$root$2d$params$2f$locale$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[next]/root-params/locale.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$routing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/routing.ts [app-rsc] (ecmascript)");
;
;
;
;
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$server$2f$react$2d$server$2f$getRequestConfig$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__getRequestConfig$3e$__["getRequestConfig"])(async ()=>{
    const locale = await __TURBOPACK__imported__module__$5b$next$5d2f$root$2d$params$2f$locale$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["locale"]();
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$use$2d$intl$2f$dist$2f$esm$2f$development$2f$core$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["hasLocale"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$routing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["routing"].locales, locale)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
    const [common, login, register, forgotPassword, resetPassword, feed, profile] = await Promise.all([
        __turbopack_context__.f({
            "./locales/en/common.json": {
                id: ()=>"[project]/src/i18n/locales/en/common.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/common.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/common.json": {
                id: ()=>"[project]/src/i18n/locales/ja/common.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/common.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/common.json": {
                id: ()=>"[project]/src/i18n/locales/ko/common.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/common.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/common.json`),
        __turbopack_context__.f({
            "./locales/en/login.json": {
                id: ()=>"[project]/src/i18n/locales/en/login.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/login.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/login.json": {
                id: ()=>"[project]/src/i18n/locales/ja/login.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/login.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/login.json": {
                id: ()=>"[project]/src/i18n/locales/ko/login.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/login.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/login.json`),
        __turbopack_context__.f({
            "./locales/en/register.json": {
                id: ()=>"[project]/src/i18n/locales/en/register.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/register.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/register.json": {
                id: ()=>"[project]/src/i18n/locales/ja/register.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/register.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/register.json": {
                id: ()=>"[project]/src/i18n/locales/ko/register.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/register.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/register.json`),
        __turbopack_context__.f({
            "./locales/en/forgot-password.json": {
                id: ()=>"[project]/src/i18n/locales/en/forgot-password.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/forgot-password.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/forgot-password.json": {
                id: ()=>"[project]/src/i18n/locales/ja/forgot-password.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/forgot-password.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/forgot-password.json": {
                id: ()=>"[project]/src/i18n/locales/ko/forgot-password.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/forgot-password.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/forgot-password.json`),
        __turbopack_context__.f({
            "./locales/en/reset-password.json": {
                id: ()=>"[project]/src/i18n/locales/en/reset-password.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/reset-password.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/reset-password.json": {
                id: ()=>"[project]/src/i18n/locales/ja/reset-password.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/reset-password.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/reset-password.json": {
                id: ()=>"[project]/src/i18n/locales/ko/reset-password.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/reset-password.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/reset-password.json`),
        __turbopack_context__.f({
            "./locales/en/feed.json": {
                id: ()=>"[project]/src/i18n/locales/en/feed.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/feed.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/feed.json": {
                id: ()=>"[project]/src/i18n/locales/ja/feed.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/feed.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/feed.json": {
                id: ()=>"[project]/src/i18n/locales/ko/feed.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/feed.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/feed.json`),
        __turbopack_context__.f({
            "./locales/en/profile.json": {
                id: ()=>"[project]/src/i18n/locales/en/profile.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/en/profile.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ja/profile.json": {
                id: ()=>"[project]/src/i18n/locales/ja/profile.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ja/profile.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            },
            "./locales/ko/profile.json": {
                id: ()=>"[project]/src/i18n/locales/ko/profile.json.[json].cjs [app-rsc] (ecmascript, async loader)",
                module: ()=>__turbopack_context__.A("[project]/src/i18n/locales/ko/profile.json.[json].cjs [app-rsc] (ecmascript, async loader)")
            }
        }).import(`./locales/${locale}/profile.json`)
    ]);
    return {
        locale,
        messages: {
            common: common.default,
            login: login.default,
            register: register.default,
            forgotPassword: forgotPassword.default,
            resetPassword: resetPassword.default,
            feed: feed.default,
            profile: profile.default
        }
    };
});
}),
"[project]/src/i18n/routing.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "routing",
    ()=>routing
]);
// 언어별 라우팅 설정
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$routing$2f$defineRouting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__defineRouting$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/routing/defineRouting.js [app-rsc] (ecmascript) <export default as defineRouting>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$config$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/config.ts [app-rsc] (ecmascript)");
;
;
const routing = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$routing$2f$defineRouting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__default__as__defineRouting$3e$__["defineRouting"])({
    locales: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$config$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["locales"],
    defaultLocale: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$config$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["defaultLocale"],
    // 모든 언어를 URL에 접두사로 표시(/ko/register, /ja/register, /en/register)
    localePrefix: "always"
});
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__00t11nmohbkxa._.js.map