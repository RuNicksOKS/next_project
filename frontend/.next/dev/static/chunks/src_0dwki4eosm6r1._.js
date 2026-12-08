(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>LogoutButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/navigation.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/session.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
function LogoutButton() {
    _s();
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"])("profile");
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [hasError, setHasError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isPending, setIsPending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // 코드적 해석: 로그아웃에 성공하면 로그인 화면으로 교체 이동, 실패하면 안내 문구 표시
    // 기능적 설명: 로그아웃 버튼 처리
    async function handleLogout() {
        setHasError(false);
        setIsPending(true);
        if (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logout"])()) {
            router.replace("/");
            return;
        }
        setHasError(true);
        setIsPending(false);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].topBar,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].logout,
                onClick: handleLogout,
                disabled: isPending,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].logoutIcon,
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: "2",
                        "aria-hidden": "true",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                d: "M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx",
                                lineNumber: 36,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                d: "M10 8l-4 4 4 4M6 12h10"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx",
                                lineNumber: 37,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx",
                        lineNumber: 35,
                        columnNumber: 9
                    }, this),
                    t("logout")
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx",
                lineNumber: 34,
                columnNumber: 7
            }, this),
            hasError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].logoutError,
                role: "alert",
                children: t("logoutError")
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx",
                lineNumber: 41,
                columnNumber: 20
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx",
        lineNumber: 33,
        columnNumber: 5
    }, this);
}
_s(LogoutButton, "Rn7FBSE7tHr+MhvCYkTpV7rc3/Y=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = LogoutButton;
var _c;
__turbopack_context__.k.register(_c, "LogoutButton");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProfileAvatar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/navigation.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_services$2f$profileImage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_services/profileImage.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
function ProfileAvatar({ user, onUserChange }) {
    _s();
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"])("profile.photo");
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const inputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const areaRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const avatarRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [isMenuOpen, setIsMenuOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isPending, setIsPending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // 코드적 해석: 메뉴가 열린 동안에만 문서의 누르기와 키 입력을 감시해, 바깥을 누르거나 Esc를 누르면 닫음
    // 기능적 설명: 선택하지 않고 메뉴 닫기
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ProfileAvatar.useEffect": ()=>{
            if (!isMenuOpen) return;
            // 코드적 해석: 누른 위치가 사진과 메뉴 영역 밖이면 메뉴를 닫음
            // 기능적 설명: 바깥 누르기 처리
            function handlePointerDown(event) {
                if (!areaRef.current?.contains(event.target)) {
                    setIsMenuOpen(false);
                }
            }
            // 코드적 해석: Esc 입력이면 메뉴를 닫고 사진 버튼으로 초점을 되돌림
            // 기능적 설명: 키보드로 메뉴 닫기
            function handleKeyDown(event) {
                if (event.key === "Escape") {
                    setIsMenuOpen(false);
                    avatarRef.current?.focus();
                }
            }
            document.addEventListener("pointerdown", handlePointerDown);
            document.addEventListener("keydown", handleKeyDown);
            return ({
                "ProfileAvatar.useEffect": ()=>{
                    document.removeEventListener("pointerdown", handlePointerDown);
                    document.removeEventListener("keydown", handleKeyDown);
                }
            })["ProfileAvatar.useEffect"];
        }
    }["ProfileAvatar.useEffect"], [
        isMenuOpen
    ]);
    // 코드적 해석: 요청 결과에 따라 회원 정보 갱신, 로그인 화면 이동, 오류 표시 중 하나를 수행
    // 기능적 설명: 사진 변경과 삭제의 공통 진행 상태 처리
    async function applyChange(request) {
        setError(null);
        setIsPending(true);
        const result = await request();
        if (result.status === "anonymous") {
            router.replace("/");
            return;
        }
        if (result.status === "success") {
            onUserChange(result.user);
        } else {
            setError(result.error);
        }
        setIsPending(false);
    }
    // 코드적 해석: 선택한 파일을 업로드하고, 같은 파일을 다시 선택해도 동작하도록 입력값을 비움
    // 기능적 설명: 파일 선택 처리
    function handleFileChange(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) {
            applyChange(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_services$2f$profileImage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["uploadProfileImage"])(file));
        }
    }
    // 코드적 해석: 메뉴를 닫고 사진 버튼으로 초점을 되돌림
    // 기능적 설명: 어두운 배경을 눌러 선택 없이 메뉴 닫기
    function handleMenuClose() {
        setIsMenuOpen(false);
        avatarRef.current?.focus();
    }
    // 코드적 해석: 메뉴를 닫고 파일 선택창을 열기
    // 기능적 설명: 편집 선택 처리
    function handleEdit() {
        setIsMenuOpen(false);
        inputRef.current?.click();
    }
    // 코드적 해석: 확인창이 닫힐 때 초점이 돌아올 수 있도록 사진 버튼에 초점을 둔 뒤 모달로 열기
    // 기능적 설명: 삭제 선택 시 확인 요청
    function handleDeleteRequest() {
        setIsMenuOpen(false);
        avatarRef.current?.focus();
        dialogRef.current?.showModal();
    }
    // 코드적 해석: 확인창을 닫고 삭제 요청
    // 기능적 설명: 삭제 확정 처리
    function handleDeleteConfirm() {
        dialogRef.current?.close();
        applyChange(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_services$2f$profileImage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteProfileImage"]);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                ref: areaRef,
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarArea,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        ref: avatarRef,
                        type: "button",
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatar,
                        onClick: ()=>setIsMenuOpen((isOpen)=>!isOpen),
                        disabled: isPending,
                        "aria-label": t("change"),
                        "aria-expanded": isMenuOpen,
                        title: t("change"),
                        children: user.profile_image_url ? // 서버가 이미 512px WebP로 변환하고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음
                        // eslint-disable-next-line @next/next/no-img-element
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarImage,
                            src: user.profile_image_url,
                            alt: ""
                        }, void 0, false, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                            lineNumber: 141,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarPlaceholder,
                            viewBox: "0 0 24 24",
                            fill: "currentColor",
                            "aria-hidden": "true",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                    cx: "12",
                                    cy: "9",
                                    r: "5"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                    lineNumber: 144,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: "M2 24c0-5.5 4.5-8.5 10-8.5s10 3 10 8.5z"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                    lineNumber: 145,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                            lineNumber: 143,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                        lineNumber: 128,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarBadge,
                        "aria-hidden": "true",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                            viewBox: "0 0 24 24",
                            fill: "none",
                            stroke: "currentColor",
                            strokeWidth: "2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: "M4 8h3l2-3h6l2 3h3v11H4z"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                    lineNumber: 151,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                    cx: "12",
                                    cy: "13",
                                    r: "3.5"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                    lineNumber: 152,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                            lineNumber: 150,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                        lineNumber: 149,
                        columnNumber: 9
                    }, this),
                    isPending && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarLoading,
                        role: "status",
                        "aria-label": t("processing")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                        lineNumber: 156,
                        columnNumber: 11
                    }, this),
                    isMenuOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarBackdrop,
                                onClick: handleMenuClose,
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                lineNumber: 160,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarMenu,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleEdit,
                                        children: t("edit")
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                        lineNumber: 162,
                                        columnNumber: 15
                                    }, this),
                                    user.profile_image_url && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].danger,
                                        onClick: handleDeleteRequest,
                                        children: t("delete")
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                        lineNumber: 164,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                lineNumber: 161,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                        lineNumber: 159,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                lineNumber: 127,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                ref: inputRef,
                type: "file",
                accept: "image/jpeg,image/png,image/webp",
                onChange: handleFileChange,
                hidden: true
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                lineNumber: 170,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
                ref: dialogRef,
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].confirm,
                "aria-labelledby": "delete-photo-title",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        id: "delete-photo-title",
                        children: t("confirmDelete")
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                        lineNumber: 172,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].confirmActions,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>dialogRef.current?.close(),
                                autoFocus: true,
                                children: t("cancel")
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                lineNumber: 174,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].danger,
                                onClick: handleDeleteConfirm,
                                children: t("delete")
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                                lineNumber: 175,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                        lineNumber: 173,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                lineNumber: 171,
                columnNumber: 7
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].avatarError,
                role: "alert",
                children: t(`errors.${error}`)
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
                lineNumber: 178,
                columnNumber: 17
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx",
        lineNumber: 126,
        columnNumber: 5
    }, this);
}
_s(ProfileAvatar, "iTe8/Wf14/nisx5PUlCVcRNoLcE=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = ProfileAvatar;
var _c;
__turbopack_context__.k.register(_c, "ProfileAvatar");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProfileHeader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfileAvatar$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_components/ProfileAvatar.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfileNickname$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
;
;
;
;
// 게시물, 팔로우 기능이 아직 없어 항목별 수는 0으로 표시
const STAT_KEYS = [
    "posts",
    "followers",
    "following"
];
function ProfileHeader({ user, onUserChange }) {
    _s();
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"])("profile.stats");
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].header,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfileAvatar$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                user: user,
                onUserChange: onUserChange
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
                lineNumber: 22,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfileNickname$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                user: user,
                onUserChange: onUserChange
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
                lineNumber: 23,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].stats,
                children: STAT_KEYS.map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].stat,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: "0"
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
                                lineNumber: 27,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: t(key)
                            }, void 0, false, {
                                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
                                lineNumber: 28,
                                columnNumber: 13
                            }, this)
                        ]
                    }, key, true, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
                        lineNumber: 26,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
                lineNumber: 24,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx",
        lineNumber: 21,
        columnNumber: 5
    }, this);
}
_s(ProfileHeader, "h6+q2O3NJKPY5uL0BIJGLIanww8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"]
    ];
});
_c = ProfileHeader;
var _c;
__turbopack_context__.k.register(_c, "ProfileHeader");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProfileNickname
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/navigation.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/nickname.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_services$2f$nickname$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_services/nickname.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
function ProfileNickname({ user, onUserChange }) {
    _s();
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"])("profile.nickname");
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [value, setValue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(user.nickname);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isPending, setIsPending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // 코드적 해석: 입력값을 현재 닉네임으로 되돌리고 오류를 지운 뒤 모달로 열기
    // 기능적 설명: 편집 시작
    function handleOpen() {
        setValue(user.nickname);
        setError(null);
        dialogRef.current?.showModal();
    }
    // 코드적 해석: 앞뒤 공백을 제거한 값이 바뀐 것이 없으면 창만 닫고, 규칙에 맞지 않으면 요청 없이 안내.
    //   저장 결과에 따라 회원 정보 갱신, 로그인 화면 이동, 오류 표시 중 하나를 수행
    // 기능적 설명: 저장 버튼과 Enter 입력 처리
    async function handleSubmit(event) {
        event.preventDefault();
        const nickname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeNickname"])(value);
        if (nickname === user.nickname) {
            dialogRef.current?.close();
            return;
        }
        if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NICKNAME_PATTERN"].test(nickname)) {
            setError("format");
            return;
        }
        setError(null);
        setIsPending(true);
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_services$2f$nickname$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateNickname"])(nickname);
        if (result.status === "anonymous") {
            router.replace("/");
            return;
        }
        if (result.status === "success") {
            onUserChange(result.user);
            dialogRef.current?.close();
        } else {
            setError(result.error);
        }
        setIsPending(false);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].nicknameArea,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].nickname,
                children: user.nickname
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                lineNumber: 70,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].nicknameEdit,
                onClick: handleOpen,
                "aria-label": t("edit"),
                title: t("edit"),
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    "aria-hidden": "true",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                        lineNumber: 73,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                    lineNumber: 72,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                lineNumber: 71,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
                ref: dialogRef,
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].confirm,
                "aria-labelledby": "nickname-dialog-title",
                // 저장 중에는 Esc로 닫혀 결과를 놓치지 않도록 함
                onCancel: (event)=>{
                    if (isPending) event.preventDefault();
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                    onSubmit: handleSubmit,
                    noValidate: true,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "nickname-dialog-title",
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].dialogTitle,
                            children: t("edit")
                        }, void 0, false, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                            lineNumber: 86,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].nicknameInput,
                            type: "text",
                            value: value,
                            onChange: (event)=>setValue(event.target.value),
                            maxLength: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$nickname$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NICKNAME_MAX_LENGTH"],
                            "aria-label": t("label"),
                            "aria-invalid": error === "format",
                            autoComplete: "nickname"
                        }, void 0, false, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                            lineNumber: 87,
                            columnNumber: 11
                        }, this),
                        error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].dialogError,
                            role: "alert",
                            children: t(`errors.${error}`)
                        }, void 0, false, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                            lineNumber: 97,
                            columnNumber: 21
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].confirmActions,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>dialogRef.current?.close(),
                                    disabled: isPending,
                                    children: t("cancel")
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                                    lineNumber: 99,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "submit",
                                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].primary,
                                    disabled: isPending,
                                    children: t("save")
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                                    lineNumber: 100,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                            lineNumber: 98,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                    lineNumber: 85,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
                lineNumber: 76,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileNickname.tsx",
        lineNumber: 69,
        columnNumber: 5
    }, this);
}
_s(ProfileNickname, "RX8ftsMbxOVvwY3oeDitDEvo5mY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = ProfileNickname;
var _c;
__turbopack_context__.k.register(_c, "ProfileNickname");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProfilePosts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
;
;
function ProfilePosts() {
    _s();
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"])("profile.posts");
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        "aria-labelledby": "profile-posts-title",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                id: "profile-posts-title",
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].tab,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                        className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].tabIcon,
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: "2",
                        "aria-hidden": "true",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: "M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"
                        }, void 0, false, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                            lineNumber: 13,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                        lineNumber: 12,
                        columnNumber: 9
                    }, this),
                    t("tab")
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                lineNumber: 11,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].grid,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].empty,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].emptyIcon,
                            viewBox: "0 0 64 64",
                            fill: "none",
                            stroke: "currentColor",
                            strokeWidth: "2",
                            "aria-hidden": "true",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                    cx: "32",
                                    cy: "32",
                                    r: "30"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                                    lineNumber: 20,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: "M20 24h6l3-5h6l3 5h6v20H20z"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                                    lineNumber: 21,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                    cx: "32",
                                    cy: "33",
                                    r: "6"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                                    lineNumber: 22,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                            lineNumber: 19,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: t("empty")
                        }, void 0, false, {
                            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                            lineNumber: 24,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                    lineNumber: 18,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
                lineNumber: 17,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx",
        lineNumber: 10,
        columnNumber: 5
    }, this);
}
_s(ProfilePosts, "h6+q2O3NJKPY5uL0BIJGLIanww8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"]
    ];
});
_c = ProfilePosts;
var _c;
__turbopack_context__.k.register(_c, "ProfilePosts");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ProfileView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-intl/dist/esm/development/react-client/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/i18n/navigation.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/session.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$LogoutButton$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_components/LogoutButton.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfileHeader$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_components/ProfileHeader.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfilePosts$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_components/ProfilePosts.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__ = __turbopack_context__.i("[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
function ProfileView() {
    _s();
    const t = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"])("profile");
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [hasError, setHasError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // 값이 바뀌면 로그인 상태를 다시 조회
    const [attempt, setAttempt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    // 코드적 해석: 처음 표시될 때와 다시 시도할 때 조회. 응답 전에 화면을 벗어나면 결과를 무시
    // 기능적 설명: 개인계정 화면에 필요한 회원 정보 불러오기
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ProfileView.useEffect": ()=>{
            let isActive = true;
            // 코드적 해석: 조회 결과에 따라 로그인 화면 이동, 오류 표시, 회원 정보 저장 중 하나를 수행
            // 기능적 설명: 로그인 상태별 화면 처리
            async function loadSession() {
                const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchSession"])();
                if (!isActive) return;
                if (session.status === "anonymous") {
                    router.replace("/");
                } else if (session.status === "error") {
                    setHasError(true);
                } else {
                    setUser(session.user);
                }
            }
            loadSession();
            return ({
                "ProfileView.useEffect": ()=>{
                    isActive = false;
                }
            })["ProfileView.useEffect"];
        }
    }["ProfileView.useEffect"], [
        router,
        attempt
    ]);
    // 코드적 해석: 오류 표시를 지우고 조회 횟수를 늘려 조회를 다시 실행
    // 기능적 설명: 불러오기 실패 후 다시 시도
    function handleRetry() {
        setHasError(false);
        setAttempt((current)=>current + 1);
    }
    if (hasError) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].status,
            role: "alert",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: t("loadError")
                }, void 0, false, {
                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
                    lineNumber: 60,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].retry,
                    onClick: handleRetry,
                    children: t("retry")
                }, void 0, false, {
                    fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
                    lineNumber: 61,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
            lineNumber: 59,
            columnNumber: 7
        }, this);
    }
    if (!user) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].status,
            role: "status",
            children: t("loading")
        }, void 0, false, {
            fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
            lineNumber: 67,
            columnNumber: 12
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$LogoutButton$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
                lineNumber: 72,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_styles$2f$profile$2e$module$2e$scss__$5b$app$2d$client$5d$__$28$css__module$29$__["default"].content,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfileHeader$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        user: user,
                        onUserChange: setUser
                    }, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
                        lineNumber: 74,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f5b$locale$5d2f28$main$292f$profile$2f$_components$2f$ProfilePosts$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
                        lineNumber: 75,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
                lineNumber: 73,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/[locale]/(main)/profile/_components/ProfileView.tsx",
        lineNumber: 71,
        columnNumber: 5
    }, this);
}
_s(ProfileView, "ayaU6qLxl4yki+BSJ1YhjrxE680=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$intl$2f$dist$2f$esm$2f$development$2f$react$2d$client$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTranslations"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$i18n$2f$navigation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = ProfileView;
var _c;
__turbopack_context__.k.register(_c, "ProfileView");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_services/nickname.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "updateNickname",
    ()=>updateNickname
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
// 닉네임 변경 API 호출
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/session.ts [app-client] (ecmascript)");
;
async function updateNickname(nickname) {
    const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchSession"])();
    if (session.status === "anonymous") return {
        status: "anonymous"
    };
    if (session.status === "error") return {
        status: "error",
        error: "failed"
    };
    try {
        const response = await fetch(`${("TURBOPACK compile-time value", "http://localhost:8000/api")}/test/profile/nickname/`, {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": session.csrfToken
            },
            body: JSON.stringify({
                nickname
            })
        });
        if (response.status === 401) return {
            status: "anonymous"
        };
        if (response.status === 429) return {
            status: "error",
            error: "tooMany"
        };
        const data = await response.json();
        if (response.ok) return {
            status: "success",
            user: data.user
        };
        if (data.code === "invalid_nickname") return {
            status: "error",
            error: "format"
        };
        return {
            status: "error",
            error: "failed"
        };
    } catch  {
        return {
            status: "error",
            error: "failed"
        };
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_services/profileImage.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "deleteProfileImage",
    ()=>deleteProfileImage,
    "uploadProfileImage",
    ()=>uploadProfileImage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
// 프로필 사진 변경, 삭제 API 호출
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/session.ts [app-client] (ecmascript)");
;
// 서버의 허용 용량과 같은 값 (backend의 apps/auth/profile/serializers.py)
const MAX_FILE_SIZE = 15 * 1024 * 1024;
// 코드적 해석: 최신 CSRF 토큰을 조회해 X-CSRFToken 헤더로 요청하고, 응답 상태와 오류 코드를 화면용 결과로 변환
// 기능적 설명: 사진 변경과 삭제가 함께 쓰는 요청 처리
async function requestProfileImage(method, body) {
    const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchSession"])();
    if (session.status === "anonymous") return {
        status: "anonymous"
    };
    if (session.status === "error") return {
        status: "error",
        error: "failed"
    };
    try {
        const response = await fetch(`${("TURBOPACK compile-time value", "http://localhost:8000/api")}/test/profile/image/`, {
            method,
            body,
            credentials: "include",
            headers: {
                "X-CSRFToken": session.csrfToken
            }
        });
        if (response.status === 401) return {
            status: "anonymous"
        };
        if (response.status === 429) return {
            status: "error",
            error: "tooMany"
        };
        const data = await response.json();
        if (response.ok) return {
            status: "success",
            user: data.user
        };
        if (data.code === "file_too_large") return {
            status: "error",
            error: "tooLarge"
        };
        if (data.code === "invalid_image") return {
            status: "error",
            error: "invalidImage"
        };
        return {
            status: "error",
            error: "failed"
        };
    } catch  {
        return {
            status: "error",
            error: "failed"
        };
    }
}
async function uploadProfileImage(file) {
    if (file.size > MAX_FILE_SIZE) return {
        status: "error",
        error: "tooLarge"
    };
    const body = new FormData();
    body.append("image", file);
    return requestProfileImage("POST", body);
}
async function deleteProfileImage() {
    return requestProfileImage("DELETE");
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/app/[locale]/(main)/profile/_styles/profile.module.scss [app-client] (css module)", ((__turbopack_context__) => {

__turbopack_context__.v({
  "avatar": "profile-module-scss-module__tx0Ynq__avatar",
  "avatar-spin": "profile-module-scss-module__tx0Ynq__avatar-spin",
  "avatarArea": "profile-module-scss-module__tx0Ynq__avatarArea",
  "avatarBackdrop": "profile-module-scss-module__tx0Ynq__avatarBackdrop",
  "avatarBadge": "profile-module-scss-module__tx0Ynq__avatarBadge",
  "avatarError": "profile-module-scss-module__tx0Ynq__avatarError",
  "avatarImage": "profile-module-scss-module__tx0Ynq__avatarImage",
  "avatarLoading": "profile-module-scss-module__tx0Ynq__avatarLoading",
  "avatarMenu": "profile-module-scss-module__tx0Ynq__avatarMenu",
  "avatarPlaceholder": "profile-module-scss-module__tx0Ynq__avatarPlaceholder",
  "confirm": "profile-module-scss-module__tx0Ynq__confirm",
  "confirmActions": "profile-module-scss-module__tx0Ynq__confirmActions",
  "content": "profile-module-scss-module__tx0Ynq__content",
  "danger": "profile-module-scss-module__tx0Ynq__danger",
  "dialogError": "profile-module-scss-module__tx0Ynq__dialogError",
  "dialogTitle": "profile-module-scss-module__tx0Ynq__dialogTitle",
  "empty": "profile-module-scss-module__tx0Ynq__empty",
  "emptyIcon": "profile-module-scss-module__tx0Ynq__emptyIcon",
  "grid": "profile-module-scss-module__tx0Ynq__grid",
  "header": "profile-module-scss-module__tx0Ynq__header",
  "logout": "profile-module-scss-module__tx0Ynq__logout",
  "logoutError": "profile-module-scss-module__tx0Ynq__logoutError",
  "logoutIcon": "profile-module-scss-module__tx0Ynq__logoutIcon",
  "nickname": "profile-module-scss-module__tx0Ynq__nickname",
  "nicknameArea": "profile-module-scss-module__tx0Ynq__nicknameArea",
  "nicknameEdit": "profile-module-scss-module__tx0Ynq__nicknameEdit",
  "nicknameInput": "profile-module-scss-module__tx0Ynq__nicknameInput",
  "primary": "profile-module-scss-module__tx0Ynq__primary",
  "retry": "profile-module-scss-module__tx0Ynq__retry",
  "stat": "profile-module-scss-module__tx0Ynq__stat",
  "stats": "profile-module-scss-module__tx0Ynq__stats",
  "status": "profile-module-scss-module__tx0Ynq__status",
  "tab": "profile-module-scss-module__tx0Ynq__tab",
  "tabIcon": "profile-module-scss-module__tx0Ynq__tabIcon",
  "topBar": "profile-module-scss-module__tx0Ynq__topBar",
});
}),
"[project]/src/services/session.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 로그인 상태 확인과 로그아웃 API 호출
// 세션 쿠키를 주고받아야 하므로 모든 요청에 credentials: "include"를 지정
// 로그인한 회원 정보
__turbopack_context__.s([
    "fetchSession",
    ()=>fetchSession,
    "logout",
    ()=>logout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
async function fetchSession() {
    try {
        const response = await fetch(`${("TURBOPACK compile-time value", "http://localhost:8000/api")}/test/me/`, {
            credentials: "include",
            cache: "no-store"
        });
        if (response.status === 401) return {
            status: "anonymous"
        };
        if (!response.ok) return {
            status: "error"
        };
        const data = await response.json();
        return {
            status: "authenticated",
            user: data.user,
            csrfToken: data.csrf_token
        };
    } catch  {
        return {
            status: "error"
        };
    }
}
async function logout() {
    const session = await fetchSession();
    if (session.status === "anonymous") return true;
    if (session.status === "error") return false;
    try {
        const response = await fetch(`${("TURBOPACK compile-time value", "http://localhost:8000/api")}/test/logout/`, {
            method: "POST",
            credentials: "include",
            headers: {
                "X-CSRFToken": session.csrfToken
            }
        });
        return response.ok || response.status === 401;
    } catch  {
        return false;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/nickname.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_0dwki4eosm6r1._.js.map