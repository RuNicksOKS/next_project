module.exports = [
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>BirthDateField
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_utils/validation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_styles/register.module.scss [app-ssr] (css module)");
"use client";
;
;
;
;
;
const PARTS = [
    "year",
    "month",
    "day"
];
// start부터 end까지의 숫자를 문자열 목록으로 만드는 함수 (start가 크면 내림차순)
function range(start, end) {
    const step = start <= end ? 1 : -1;
    return Array.from({
        length: Math.abs(end - start) + 1
    }, (_, index)=>String(start + index * step));
}
function BirthDateField({ value, invalid, errorId, onChange, onLeave, children }) {
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTranslations"])("register");
    const [isHelpOpen, setIsHelpOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // 최근 연도부터 보이도록 내림차순으로 구성
    const options = {
        year: range(new Date().getFullYear(), Number(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MIN_BIRTH_DATE"].slice(0, 4))),
        month: range(1, 12),
        day: range(1, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDaysInMonth"])(value.year, value.month))
    };
    // 선택값을 반영하고, 바뀐 달에 없는 날짜는 선택을 해제하는 함수
    function handleSelect(part, selected) {
        const next = {
            ...value,
            [part]: selected
        };
        if (Number(next.day) > (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDaysInMonth"])(next.year, next.month)) next.day = "";
        onChange(next);
    }
    // 세 선택칸 밖으로 포커스가 나갔을 때만 알리는 함수
    function handleBlur(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) onLeave();
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
        "aria-describedby": errorId,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].label,
                children: t("birthDate")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                lineNumber: 54,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].helpButton,
                "aria-label": t("birthDateHelpLabel"),
                "aria-expanded": isHelpOpen,
                "aria-controls": "birthDate-help",
                onClick: ()=>setIsHelpOpen((open)=>!open),
                children: "?"
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                lineNumber: 55,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                id: "birthDate-help",
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].helpText,
                hidden: !isHelpOpen,
                children: t("birthDateHelp")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                lineNumber: 65,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].selects,
                onBlur: handleBlur,
                children: PARTS.map((part)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].selectBox,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            name: `birth-${part}`,
                            className: value[part] ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].select : `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].select} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].empty}`,
                            value: value[part],
                            onChange: (event)=>handleSelect(part, event.target.value),
                            "aria-label": t(`birthParts.${part}`),
                            "aria-invalid": invalid,
                            autoComplete: `bday-${part}`,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "",
                                    disabled: true,
                                    children: t(`birthParts.${part}`)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                                    lineNumber: 78,
                                    columnNumber: 15
                                }, this),
                                options[part].map((option)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: option,
                                        children: t(`birthOptions.${part}`, {
                                            value: option
                                        })
                                    }, option, false, {
                                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                                        lineNumber: 80,
                                        columnNumber: 17
                                    }, this))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                            lineNumber: 69,
                            columnNumber: 13
                        }, this)
                    }, part, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                        lineNumber: 68,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
                lineNumber: 66,
                columnNumber: 7
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx",
        lineNumber: 53,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RegisterForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/navigation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Button$2f$Button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/Button/Button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/Input/Input.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_components$2f$BirthDateField$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_components/BirthDateField.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_components$2f$VerifyEmailForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_services$2f$emailVerification$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_services/emailVerification.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_utils/validation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/nickname.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$countries$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_utils/countries.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_styles/register.module.scss [app-ssr] (css module)");
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
// 생년월일은 선택칸 3개로 나누어 관리하므로 제외
const INITIAL_VALUES = {
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    nickname: "",
    gender: "",
    country: "",
    phone: ""
};
const INITIAL_BIRTH = {
    year: "",
    month: "",
    day: ""
};
function RegisterForm() {
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTranslations"])("register");
    const tCommon = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTranslations"])("common");
    const [values, setValues] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(INITIAL_VALUES);
    const [birth, setBirth] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(INITIAL_BIRTH);
    const [touched, setTouched] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [isSending, setIsSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [sendError, setSendError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    // 값이 있으면 인증번호 입력 화면을 표시 (인증번호를 보낸 시점의 입력값)
    const [pendingSignup, setPendingSignup] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const errors = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateRegister"])({
        ...values,
        birthDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toBirthDate"])(birth.year, birth.month, birth.day)
    });
    // 모든 입력값에 오류가 없을 때만 가입 버튼을 활성화
    const isValid = Object.keys(errors).length === 0;
    // 사용자가 지나간 항목에만 보여줄 오류 코드를 반환하는 함수
    function visibleError(field) {
        return touched[field] ? errors[field] : undefined;
    }
    // 입력값이 바뀌면 상태에 저장하는 함수
    function handleChange(event) {
        const { name, value } = event.target;
        // 휴대폰 번호는 입력하는 즉시 불필요한 기호를 제거
        const nextValue = name === "phone" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizePhone"])(value) : value;
        setValues((previous)=>({
                ...previous,
                [name]: nextValue
            }));
        setSendError(null);
    }
    // 생년월일 선택이 바뀌면 상태에 저장하는 함수
    function handleBirthChange(next) {
        setBirth(next);
    }
    // 입력창에서 벗어나면 해당 항목의 오류 표시를 시작하는 함수
    function handleBlur(event) {
        const { name } = event.target;
        setTouched((previous)=>({
                ...previous,
                [name]: true
            }));
    }
    // 이메일로 인증번호를 보내고, 성공하면 인증번호 입력 화면으로 전환하는 함수
    async function handleSubmit(event) {
        event.preventDefault();
        if (!isValid || isSending) return;
        const email = values.email.trim();
        setSendError(null);
        setIsSending(true);
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_services$2f$emailVerification$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sendVerificationCode"])(email);
        setIsSending(false);
        if (result !== "success") {
            setSendError(result);
            return;
        }
        const { name, ...rest } = values;
        setPendingSignup({
            ...rest,
            email,
            username: name.trim(),
            birthDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toBirthDate"])(birth.year, birth.month, birth.day)
        });
    }
    // 입력창에 공통으로 필요한 속성(값, 이벤트, 오류 연결)을 만드는 함수
    function fieldProps(field) {
        const error = visibleError(field);
        return {
            name: field,
            value: values[field],
            onChange: handleChange,
            onBlur: handleBlur,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `${field}-error` : undefined
        };
    }
    // 항목 아래에 오류 문구를 그리는 함수
    function renderError(field) {
        const error = visibleError(field);
        if (!error) return null;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            id: `${field}-error`,
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].error,
            "aria-live": "polite",
            children: t(`errors.${error}`)
        }, void 0, false, {
            fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
            lineNumber: 123,
            columnNumber: 7
        }, this);
    }
    // 입력값은 이 컴포넌트에 남아 있으므로 돌아와도 유지됨
    if (pendingSignup) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_components$2f$VerifyEmailForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
            signupData: pendingSignup,
            onBack: ()=>setPendingSignup(null)
        }, void 0, false, {
            fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
            lineNumber: 131,
            columnNumber: 12
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].container,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].logo,
                children: tCommon("logo")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                lineNumber: 136,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].form,
                method: "post",
                onSubmit: handleSubmit,
                noValidate: true,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                ...fieldProps("email"),
                                type: "email",
                                maxLength: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["EMAIL_MAX_LENGTH"],
                                placeholder: tCommon("email"),
                                "aria-label": tCommon("email"),
                                autoComplete: "email"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 140,
                                columnNumber: 11
                            }, this),
                            renderError("email")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 139,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                ...fieldProps("password"),
                                type: "password",
                                maxLength: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PASSWORD_MAX_LENGTH"],
                                placeholder: tCommon("password"),
                                "aria-label": tCommon("password"),
                                autoComplete: "new-password"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 145,
                                columnNumber: 11
                            }, this),
                            renderError("password")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 144,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                ...fieldProps("confirmPassword"),
                                type: "password",
                                maxLength: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PASSWORD_MAX_LENGTH"],
                                placeholder: t("confirmPassword"),
                                "aria-label": t("confirmPassword"),
                                autoComplete: "new-password"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 150,
                                columnNumber: 11
                            }, this),
                            renderError("confirmPassword")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 149,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                ...fieldProps("name"),
                                type: "text",
                                maxLength: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NAME_MAX_LENGTH"],
                                placeholder: t("name"),
                                "aria-label": t("name"),
                                autoComplete: "name"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 155,
                                columnNumber: 11
                            }, this),
                            renderError("name")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 154,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                ...fieldProps("nickname"),
                                type: "text",
                                maxLength: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NICKNAME_MAX_LENGTH"],
                                placeholder: t("nickname"),
                                "aria-label": t("nickname"),
                                autoComplete: "nickname"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 160,
                                columnNumber: 11
                            }, this),
                            renderError("nickname")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 159,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("fieldset", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        "aria-describedby": visibleError("gender") ? "gender-error" : undefined,
                        onBlur: (event)=>{
                            // 성별 선택 항목 밖으로 포커스가 나갔을 때만 오류 표시를 시작
                            if (!event.currentTarget.contains(event.relatedTarget)) {
                                setTouched((previous)=>({
                                        ...previous,
                                        gender: true
                                    }));
                            }
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("legend", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].label,
                                children: t("gender")
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 174,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].options,
                                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$validation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GENDERS"].map((gender)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].option,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "radio",
                                                name: "gender",
                                                value: gender,
                                                checked: values.gender === gender,
                                                onChange: handleChange
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                                lineNumber: 178,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: t(`genders.${gender}`)
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                                lineNumber: 185,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, gender, true, {
                                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                        lineNumber: 177,
                                        columnNumber: 15
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 175,
                                columnNumber: 11
                            }, this),
                            renderError("gender")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 164,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_components$2f$BirthDateField$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        value: birth,
                        invalid: Boolean(visibleError("birthDate")),
                        errorId: visibleError("birthDate") ? "birthDate-error" : undefined,
                        onChange: handleBirthChange,
                        onLeave: ()=>setTouched((previous)=>({
                                    ...previous,
                                    birthDate: true
                                })),
                        children: renderError("birthDate")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 192,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].field,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].phoneRow,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].selectBox} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].countryBox}`,
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            ...fieldProps("country"),
                                            className: values.country ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].select : `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].select} ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].empty}`,
                                            "aria-label": t("country"),
                                            autoComplete: "country",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "",
                                                    disabled: true,
                                                    children: t("country")
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                                    lineNumber: 212,
                                                    columnNumber: 17
                                                }, this),
                                                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$countries$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["COUNTRIES"].map(({ code, dialCode })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: code,
                                                        children: `${dialCode} ${t(`countries.${code}`)}`
                                                    }, code, false, {
                                                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                                        lineNumber: 215,
                                                        columnNumber: 19
                                                    }, this))
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                            lineNumber: 206,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                        lineNumber: 205,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        ...fieldProps("phone"),
                                        type: "tel",
                                        inputMode: "tel",
                                        placeholder: t("phone"),
                                        "aria-label": t("phone"),
                                        autoComplete: "tel-national"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                        lineNumber: 219,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                                lineNumber: 204,
                                columnNumber: 11
                            }, this),
                            renderError("country"),
                            renderError("phone")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 203,
                        columnNumber: 9
                    }, this),
                    sendError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].error,
                        role: "alert",
                        children: t(`sendErrors.${sendError}`)
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 226,
                        columnNumber: 11
                    }, this),
                    !isValid && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        id: "submit-hint",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].hint,
                        children: t("submitHint")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 229,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Button$2f$Button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        type: "submit",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].submit,
                        disabled: !isValid || isSending,
                        "aria-describedby": isValid ? undefined : "submit-hint",
                        children: isSending ? t("sending") : t("submit")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                        lineNumber: 231,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                lineNumber: 138,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].links,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Link"], {
                    href: "/",
                    children: t("login")
                }, void 0, false, {
                    fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                    lineNumber: 236,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
                lineNumber: 235,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(auth)/register/_components/RegisterForm.tsx",
        lineNumber: 135,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>VerifyEmailForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/navigation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Button$2f$Button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/Button/Button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/Input/Input.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_services$2f$emailVerification$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_services/emailVerification.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_styles/register.module.scss [app-ssr] (css module)");
"use client";
;
;
;
;
;
;
;
;
// 백엔드가 만드는 인증번호 길이 (영문 대문자 + 숫자)
const CODE_LENGTH = 6;
function VerifyEmailForm({ signupData, onBack }) {
    const { email } = signupData;
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTranslations"])("register");
    const tCommon = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTranslations"])("common");
    const [code, setCode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [message, setMessage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pending, setPending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isCompleted, setIsCompleted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const canSubmit = code.length === CODE_LENGTH && !pending;
    // 영문과 숫자만 남기고 대문자로 바꿔 저장하는 함수 (인증번호는 대문자로 비교됨)
    function handleChange(event) {
        // 공백이 섞인 번호를 붙여넣어도 잘리지 않도록 정리한 뒤에 길이를 제한
        const cleaned = event.target.value.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "");
        setCode(cleaned.slice(0, CODE_LENGTH));
        setMessage(null);
    }
    // 인증번호 확인과 회원가입을 요청하는 함수
    async function handleSubmit(event) {
        event.preventDefault();
        if (!canSubmit) return;
        setPending("verify");
        setMessage(null);
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_services$2f$emailVerification$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signupWithCode"])(signupData, code);
        setPending(null);
        if (result === "success") setIsCompleted(true);
        else setMessage({
            type: "error",
            key: `verify.errors.${result}`
        });
    }
    // 새 인증번호 전송을 요청하는 함수
    async function handleResend() {
        setPending("resend");
        setMessage(null);
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_services$2f$emailVerification$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sendVerificationCode"])(email);
        setPending(null);
        if (result === "success") {
            setCode("");
            setMessage({
                type: "notice",
                key: "verify.resent"
            });
        } else {
            setMessage({
                type: "error",
                key: `sendErrors.${result}`
            });
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].container,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].logo,
                children: tCommon("logo")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                lineNumber: 73,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].title,
                children: t("verify.title")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                lineNumber: 74,
                columnNumber: 7
            }, this),
            isCompleted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].notice,
                role: "status",
                children: t("verify.completed")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                lineNumber: 77,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].form,
                method: "post",
                onSubmit: handleSubmit,
                noValidate: true,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].description,
                        children: [
                            t("verify.description", {
                                email
                            }),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                                lineNumber: 82,
                                columnNumber: 13
                            }, this),
                            t("verify.validity")
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                        lineNumber: 80,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        type: "text",
                        name: "verificationCode",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].code,
                        value: code,
                        onChange: handleChange,
                        placeholder: t("verify.codeLabel"),
                        "aria-label": t("verify.codeLabel"),
                        autoComplete: "one-time-code",
                        autoCapitalize: "characters",
                        spellCheck: false,
                        autoFocus: true
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                        lineNumber: 85,
                        columnNumber: 11
                    }, this),
                    message && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: message.type === "error" ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].error : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].notice,
                        role: message.type === "error" ? "alert" : "status",
                        children: t(message.key)
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                        lineNumber: 99,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Button$2f$Button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        type: "submit",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].submit,
                        disabled: !canSubmit,
                        children: pending === "verify" ? t("verify.checking") : t("verify.submit")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                        lineNumber: 103,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].textButton,
                        onClick: handleResend,
                        disabled: Boolean(pending),
                        children: pending === "resend" ? t("sending") : t("verify.resend")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                        lineNumber: 106,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].textButton,
                        onClick: onBack,
                        disabled: Boolean(pending),
                        children: t("verify.back")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                        lineNumber: 109,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                lineNumber: 79,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_styles$2f$register$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].links,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Link"], {
                    href: "/",
                    children: t("login")
                }, void 0, false, {
                    fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                    lineNumber: 116,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
                lineNumber: 115,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(auth)/register/_components/VerifyEmailForm.tsx",
        lineNumber: 72,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/app/[locale]/(auth)/register/_services/emailVerification.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 이메일 인증번호 전송 및 회원가입 API 호출
__turbopack_context__.s([
    "sendVerificationCode",
    ()=>sendVerificationCode,
    "signupWithCode",
    ()=>signupWithCode
]);
// 코드적 해석: JSON을 POST로 보내고 성공 여부를 반환하며, 실패하면 HTTP 상태와 오류 코드를 함께 반환
// 기능적 설명: 인증번호 전송과 회원가입 API의 공통 요청
async function postJson(path, body) {
    try {
        const response = await fetch(`${("TURBOPACK compile-time value", "http://localhost:8000/api")}${path}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });
        if (response.ok) return {
            ok: true
        };
        const data = await response.json();
        return {
            ok: false,
            status: response.status,
            code: data.code
        };
    } catch  {
        // 서버에 연결할 수 없거나 응답이 JSON이 아닌 경우
        return {
            ok: false
        };
    }
}
async function sendVerificationCode(email) {
    const result = await postJson("/test/send_verification_email/", {
        email
    });
    if (result.ok) return "success";
    if (result.status === 429) return "tooMany";
    return result.code === "email_taken" ? "emailTaken" : "error";
}
// 백엔드의 오류 코드와 화면의 결과값 연결
const SIGNUP_ERRORS = {
    invalid_code: "invalidCode",
    too_many_attempts: "tooManyAttempts",
    expired: "expired",
    email_taken: "emailTaken",
    invalid_input: "invalidInput"
};
async function signupWithCode(data, code) {
    const result = await postJson("/test/signup/", {
        ...data,
        verification_code: code
    });
    if (result.ok) return "success";
    return SIGNUP_ERRORS[result.code ?? ""] ?? "error";
}
}),
"[project]/src/app/[locale]/(auth)/register/_styles/register.module.scss [app-ssr] (css module)", ((__turbopack_context__) => {

__turbopack_context__.v({
  "code": "register-module-scss-module__jaSMla__code",
  "container": "register-module-scss-module__jaSMla__container",
  "countryBox": "register-module-scss-module__jaSMla__countryBox",
  "description": "register-module-scss-module__jaSMla__description",
  "empty": "register-module-scss-module__jaSMla__empty",
  "error": "register-module-scss-module__jaSMla__error",
  "field": "register-module-scss-module__jaSMla__field",
  "form": "register-module-scss-module__jaSMla__form",
  "helpButton": "register-module-scss-module__jaSMla__helpButton",
  "helpText": "register-module-scss-module__jaSMla__helpText",
  "hint": "register-module-scss-module__jaSMla__hint",
  "label": "register-module-scss-module__jaSMla__label",
  "links": "register-module-scss-module__jaSMla__links",
  "logo": "register-module-scss-module__jaSMla__logo",
  "notice": "register-module-scss-module__jaSMla__notice",
  "option": "register-module-scss-module__jaSMla__option",
  "options": "register-module-scss-module__jaSMla__options",
  "phoneRow": "register-module-scss-module__jaSMla__phoneRow",
  "select": "register-module-scss-module__jaSMla__select",
  "selectBox": "register-module-scss-module__jaSMla__selectBox",
  "selects": "register-module-scss-module__jaSMla__selects",
  "submit": "register-module-scss-module__jaSMla__submit",
  "textButton": "register-module-scss-module__jaSMla__textButton",
  "title": "register-module-scss-module__jaSMla__title",
});
}),
"[project]/src/app/[locale]/(auth)/register/_utils/countries.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 선택할 수 있는 국가와 국가번호 (국가 이름은 register.json의 countries에서 관리)
__turbopack_context__.s([
    "COUNTRIES",
    ()=>COUNTRIES
]);
const COUNTRIES = [
    {
        code: "KR",
        dialCode: "+82"
    },
    {
        code: "JP",
        dialCode: "+81"
    },
    {
        code: "US",
        dialCode: "+1"
    },
    {
        code: "CA",
        dialCode: "+1"
    },
    {
        code: "CN",
        dialCode: "+86"
    },
    {
        code: "TW",
        dialCode: "+886"
    },
    {
        code: "HK",
        dialCode: "+852"
    },
    {
        code: "SG",
        dialCode: "+65"
    },
    {
        code: "VN",
        dialCode: "+84"
    },
    {
        code: "TH",
        dialCode: "+66"
    },
    {
        code: "PH",
        dialCode: "+63"
    },
    {
        code: "ID",
        dialCode: "+62"
    },
    {
        code: "MY",
        dialCode: "+60"
    },
    {
        code: "IN",
        dialCode: "+91"
    },
    {
        code: "AU",
        dialCode: "+61"
    },
    {
        code: "NZ",
        dialCode: "+64"
    },
    {
        code: "GB",
        dialCode: "+44"
    },
    {
        code: "DE",
        dialCode: "+49"
    },
    {
        code: "FR",
        dialCode: "+33"
    },
    {
        code: "IT",
        dialCode: "+39"
    },
    {
        code: "ES",
        dialCode: "+34"
    }
];
}),
"[project]/src/app/[locale]/(auth)/register/_utils/validation.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "EMAIL_MAX_LENGTH",
    ()=>EMAIL_MAX_LENGTH,
    "EMAIL_PATTERN",
    ()=>EMAIL_PATTERN,
    "GENDERS",
    ()=>GENDERS,
    "MIN_BIRTH_DATE",
    ()=>MIN_BIRTH_DATE,
    "NAME_MAX_LENGTH",
    ()=>NAME_MAX_LENGTH,
    "PASSWORD_MAX_LENGTH",
    ()=>PASSWORD_MAX_LENGTH,
    "PASSWORD_PATTERN",
    ()=>PASSWORD_PATTERN,
    "PHONE_PATTERN",
    ()=>PHONE_PATTERN,
    "getDaysInMonth",
    ()=>getDaysInMonth,
    "sanitizePhone",
    ()=>sanitizePhone,
    "toBirthDate",
    ()=>toBirthDate,
    "validateRegister",
    ()=>validateRegister
]);
// 회원가입 입력값 검사 규칙
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/nickname.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$countries$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(auth)/register/_utils/countries.ts [app-ssr] (ecmascript)");
;
;
const GENDERS = [
    "male",
    "female"
];
const MIN_BIRTH_DATE = "1900-01-01";
const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MAX_LENGTH = 64;
const NAME_MAX_LENGTH = 50;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,64}$/;
// 글자로 시작하는 2~50자 (공백과 . ' · - 허용, 숫자는 불가)
const NAME_PATTERN = /^(?=.{2,50}$)\p{L}[\p{L}\p{M} .'·-]*$/u;
const PHONE_PATTERN = /^\d{7,15}$/;
function sanitizePhone(value) {
    // 전각 숫자(１２３)와 전각 +는 반각으로 변환
    const normalized = value.normalize("NFKC").trim();
    const digits = normalized.replace(/\D/g, "");
    return normalized.startsWith("+") ? `+${digits}` : digits;
}
// Date 객체를 사용자 지역 시간 기준의 YYYY-MM-DD 문자열로 바꾸는 함수
function toDateString(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}
function getDaysInMonth(year, month) {
    if (!month) return 31;
    // 연도를 고르기 전에는 2월 29일도 선택할 수 있도록 윤년(2000년)을 기준으로 계산
    return new Date(Date.UTC(Number(year || 2000), Number(month), 0)).getUTCDate();
}
function toBirthDate(year, month, day) {
    if (!year || !month || !day) return "";
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}
// 문자열이 달력에 실제로 있는 YYYY-MM-DD 날짜인지 확인하는 함수
function isRealDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    // 2월 30일처럼 없는 날짜는 다른 날짜로 넘어가거나 변환에 실패함
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
function validateRegister(values, today = new Date()) {
    const errors = {};
    const email = values.email.trim();
    const name = values.name.trim();
    if (!email) errors.email = "emailRequired";
    else if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) errors.email = "emailFormat";
    if (!values.password) errors.password = "passwordRequired";
    else if (!PASSWORD_PATTERN.test(values.password)) errors.password = "passwordFormat";
    if (!values.confirmPassword) errors.confirmPassword = "confirmRequired";
    else if (values.confirmPassword !== values.password) errors.confirmPassword = "confirmMismatch";
    if (!name) errors.name = "nameRequired";
    else if (!NAME_PATTERN.test(name)) errors.name = "nameFormat";
    const nickname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeNickname"])(values.nickname);
    if (!nickname) errors.nickname = "nicknameRequired";
    else if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NICKNAME_PATTERN"].test(nickname)) errors.nickname = "nicknameFormat";
    if (!GENDERS.includes(values.gender)) errors.gender = "genderRequired";
    // 연도, 월, 일을 모두 선택하지 않으면 빈 값이 전달됨
    if (!isRealDate(values.birthDate)) errors.birthDate = "birthDateRequired";
    else if (values.birthDate < MIN_BIRTH_DATE || values.birthDate > toDateString(today)) errors.birthDate = "birthDateRange";
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$auth$292f$register$2f$_utils$2f$countries$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["COUNTRIES"].some(({ code })=>code === values.country)) errors.country = "countryRequired";
    if (!values.phone) errors.phone = "phoneRequired";
    else if (!PHONE_PATTERN.test(values.phone)) errors.phone = "phoneFormat";
    return errors;
}
}),
"[project]/src/components/ui/Button/Button.module.scss [app-ssr] (css module)", ((__turbopack_context__) => {

__turbopack_context__.v({
  "button": "Button-module-scss-module__VLzsWq__button",
});
}),
"[project]/src/components/ui/Button/Button.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Button
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Button$2f$Button$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/components/ui/Button/Button.module.scss [app-ssr] (css module)");
;
;
function Button(props) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        ...props,
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Button$2f$Button$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].button} ${props.className ?? ""}`
    }, void 0, false, {
        fileName: "[project]/src/components/ui/Button/Button.tsx",
        lineNumber: 4,
        columnNumber: 10
    }, this);
}
}),
"[project]/src/components/ui/Input/Input.module.scss [app-ssr] (css module)", ((__turbopack_context__) => {

__turbopack_context__.v({
  "input": "Input-module-scss-module__u7FmTq__input",
});
}),
"[project]/src/components/ui/Input/Input.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Input
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/components/ui/Input/Input.module.scss [app-ssr] (css module)");
;
;
function Input(props) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
        ...props,
        className: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$Input$2f$Input$2e$module$2e$scss__$5b$app$2d$ssr$5d$__$28$css__module$29$__["default"].input} ${props.className ?? ""}`
    }, void 0, false, {
        fileName: "[project]/src/components/ui/Input/Input.tsx",
        lineNumber: 4,
        columnNumber: 10
    }, this);
}
}),
"[project]/src/i18n/config.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/i18n/navigation.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Link",
    ()=>Link,
    "getPathname",
    ()=>getPathname,
    "redirect",
    ()=>redirect,
    "usePathname",
    ()=>usePathname,
    "useRouter",
    ()=>useRouter
]);
// 언어별 페이지 이동 처리
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$navigation$2f$react$2d$client$2f$createNavigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__createNavigation$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/navigation/react-client/createNavigation.js [app-ssr] (ecmascript) <export default as createNavigation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$routing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/routing.ts [app-ssr] (ecmascript)");
;
;
const { Link, redirect, usePathname, useRouter, getPathname } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$navigation$2f$react$2d$client$2f$createNavigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__createNavigation$3e$__["createNavigation"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$routing$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["routing"]);
}),
"[project]/src/i18n/routing.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "routing",
    ()=>routing
]);
// 언어별 라우팅 설정
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$routing$2f$defineRouting$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__defineRouting$3e$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/routing/defineRouting.js [app-ssr] (ecmascript) <export default as defineRouting>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/config.ts [app-ssr] (ecmascript)");
;
;
const routing = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$routing$2f$defineRouting$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__defineRouting$3e$__["defineRouting"])({
    locales: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["locales"],
    defaultLocale: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["defaultLocale"],
    // 모든 언어를 URL에 접두사로 표시(/ko/register, /ja/register, /en/register)
    localePrefix: "always"
});
}),
"[project]/src/utils/nickname.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 닉네임 규칙: 회원가입과 프로필 편집에서 함께 사용
// 백엔드의 normalize_nickname, is_valid_nickname(apps/auth/register/serializers.py)과 같은 규칙이므로 함께 수정해야 함
__turbopack_context__.s([
    "NICKNAME_MAX_LENGTH",
    ()=>NICKNAME_MAX_LENGTH,
    "NICKNAME_PATTERN",
    ()=>NICKNAME_PATTERN,
    "normalizeNickname",
    ()=>normalizeNickname
]);
const NICKNAME_MAX_LENGTH = 20;
const NICKNAME_PATTERN = /^(?=.{2,20}$)[\p{L}\p{N}_]+(?: [\p{L}\p{N}_]+)*$/u;
function normalizeNickname(value) {
    return value.replace(/\u3000/g, " ").replace(/^ +| +$/g, "");
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1lzplendkj591._.js.map