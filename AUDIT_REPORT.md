# React Web App Audit Report

**Scope:** `src/app/pages/`, `src/app/components/`, `src/app/hooks/`, `src/app/utils/`  
**Date:** February 19, 2026

---

## 1. PAGES

### Login.tsx
- **Code quality:** `error: any` in catch (line 30); unused import `Phone` from lucide-react; "Sign up" and "Need an account?" buttons have no `onClick` handlers (dead UI). Apple sign-in path: `setLoading(false)` only inside `setTimeout` for non-Apple; if Apple throws, loading stays true.
- **TypeScript:** Explicit `any` for `error` in catch.
- **Accessibility:** Sign-in and Sign up buttons lack `aria-label`/accessible names for icon-only or mixed content; Info button has no `aria-label`.
- **UI/UX:** No loading state shown for Apple during OAuth redirect; Email button not disabled when `loading`.

### Payment.tsx
- **Code quality:** Unused import `BarChart3`; hardcoded Supabase function URL and price "$29.99/year"; catch block uses untyped `error`.
- **TypeScript:** `catch (error)` without type.
- **Performance:** Features array and variants recreated every render (could move outside component or memoize).

### WeekView.tsx
- **Code quality:** All data hardcoded: `daysOfWeek`, `mockWeekTasks`, dates (Feb 16–22, 2026); `key={idx}` for list (prefer stable id).
- **Animation:** Stagger/entrance only; no exit or layout animations.
- **TypeScript:** Mock types inline; no shared type for task/day.

### VoiceAssistant.tsx
- **Code quality:** Voice flow is fully mocked (setTimeout with fixed transcript "Plan my day"); `voiceCommands` hardcoded.
- **Accessibility:** Large mic button has no `aria-label`, `aria-pressed`, or live region for "Listening..." / transcript.
- **UI/UX:** No error state if "voice recognition" fails; command chips are non-interactive spans (could be buttons for a11y).

### Today.tsx
- **Code quality:** Hardcoded `DAYS`, `TASKS`, and user name "Jose Maria"; very long Unsplash URLs with Figma referral params (Figma export artifact).
- **Figma/export:** Long `src` URLs; consider shorter CDN or local assets.
- **Accessibility:** Calendar day buttons lack `aria-pressed` for active day; "See all" buttons have no target/aria.
- **Performance:** `TASKS` and `DAYS` recreated each render (could be module-level or from hook).

### TaskDetails.tsx
- **Code quality:** Task is fully mock; `id` from `useParams()` is ignored (same content for any id). `layoutId={`task-${id}`}` can conflict if multiple instances.
- **TypeScript:** Task object could be typed and derived from route id when data is real.
- **Animation:** `AnimatePresence` height animation on steps can be janky (height: auto); consider `overflow: hidden` + explicit height or variant.

### Settings.tsx
- **Code quality:** Delete-all-data uses `publicAnonKey` in Authorization header (not user token)—likely wrong for authenticated delete; hardcoded "Alex Johnson" / "alex@email.com". Quiet Hours inputs uncontrolled (`defaultValue` only).
- **Accessibility:** Modals need focus trap and `aria-modal`; first focusable element should receive focus when opened.
- **UI/UX:** Quiet Hours not persisted; no toast/feedback for time change.

### ProjectInput.tsx
- **Code quality:** Generally solid; provider check `response.tasks[0]?.provider` could throw if `tasks` empty.
- **TypeScript:** Safe error handling with `instanceof Error`.
- **Performance:** Container/item variants defined inside file (fine); no heavy re-renders observed.

### Progress.tsx
- **Code quality:** All stats hardcoded (streak 12, completedThisWeek 5, etc.); `weekData` and `colors` hardcoded; `cn` imported but unused.
- **TypeScript:** Chart/Recharts types could be stricter.
- **Performance:** Recharts and motion on same page; ensure chart doesn’t re-render unnecessarily.

### Onboarding.tsx
- **Code quality:** `screens[].title` (e.g. "3Step") not rendered—only subtitle/description used; minor dead data.
- **Animation:** AnimatePresence and motion used correctly.

### NotificationPermissions.tsx
- **Code quality:** No real permission request (navigate only); state is local only.
- **Animation:** No motion/transitions (unlike other onboarding steps).
- **Accessibility:** Switches and buttons need proper labels (largely present).

### NotFound.tsx
- **Code quality:** Minimal; no issues.
- **Accessibility:** Single button could have `aria-label` if context helps (e.g. "Go to Today page").

### MonthView.tsx
- **Code quality:** `BUSY_DAYS` fixed 2025 dates; `TASKS` mock; week header has duplicate "T" for Tuesday/Thursday (`["M", "T", "W", "T", "F", "S", "S"]`); Plus button no handler.
- **TypeScript:** Task type uses `id: number` and array index for color—fragile.
- **Accessibility:** Calendar grid buttons need `aria-selected` for selected day; month nav needs `aria-label`.

### DayTimeline.tsx
- **Code quality:** Hardcoded "Wednesday, February 18" and `mockBlocks`; time slots and blocks are static.
- **Animation:** Block entrance with delay can feel sluggish.
- **Accessibility:** Timeline and blocks not exposed to screen readers (no roles/labels).

### AIChat.tsx
- **Code quality:** `(window as any).SpeechRecognition` and `event: any` in voice handler; uses `alert()` for unsupported voice; class `pb-safe-offset-bottom` may be custom (verify in CSS).
- **TypeScript:** `any` for `window` and speech event.
- **Accessibility:** Input and send button need proper labels; "AI Mode" / "Standard" toggles not announced; message list should be a live region or have `aria-live`.
- **UI/UX:** No retry or clear error state for failed chat request.

---

## 2. COMPONENTS (non-UI)

### AuthGuard.tsx
- **Code quality:** `user: any`, `session: any` in context and state; `PUBLIC_ROUTES` includes `/permissions` (consistent with RootLayout).
- **TypeScript:** Auth context and state use `any` for user/session; should use Supabase `User` and `Session` types.
- **Performance:** `useEffect` for auth init has empty dependency array but uses `location.pathname` and `navigate`—could miss updates if route changes without remount; consider including `location.pathname` or using a ref for mounted check only.

### WelcomeGuide.tsx
- **Code quality:** No major issues.
- **Accessibility:** Section headings and list structure are present; could use `role="region"` and `aria-labelledby` for the card.

### TopBar.tsx
- **Accessibility:** Back button has no `aria-label` (e.g. "Go back"); decorative Logo in center could have `aria-hidden="true"` if it’s not functional.

### SplashScreen.tsx
- **Animation:** `motion.h1` uses `animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}`—`backgroundPosition` does not animate gradient on text as intended (gradient is on `bg-clip-text`); animation has no visible effect and can be removed or replaced (e.g. opacity/scale).

### TaskCard.tsx
- **Performance:** Not memoized; parent list in Today re-renders can re-render all cards.
- **Accessibility:** Action buttons "Done", "Later", "Simplify" are clear; card could have `role="button"` or ensure single focusable element if whole card is clickable.

### RootLayout.tsx
- **Code quality:** Correct; `hideNavPaths` and `showBottomNav` logic clear.
- **Animation:** Page transition with AnimatePresence and motion.div is consistent.

### ResponsiveContainer.tsx
- **Code quality:** Simple wrapper; no issues.

### Pill.tsx
- **Code quality:** Clean; no issues.

### Logo.tsx
- **Code quality:** SVG with hardcoded fill; acceptable for logo.

### LoadingSpinner.tsx
- **Accessibility:** No `role="status"` or `aria-label="Loading"` for screen readers.

### FloatingAIButton.tsx
- **Accessibility:** No `aria-label` (e.g. "Open AI chat").

### ErrorBoundary.tsx
- **Code quality:** `componentDidCatch(error, errorInfo: any)`; errorInfo typed as `any`.
- **TypeScript:** `ErrorInfo` type from React should be used for second parameter.

### DemoModeBanner.tsx
- **Accessibility:** Dismiss button (X) has no `aria-label` ("Dismiss" or "Close banner").

### CalendarCard.tsx
- **Code quality:** `getMonthIndex` could use date-fns or a single source of month names.
- **Accessibility:** Day cells are clickable divs; should be buttons and have `aria-selected` for selected day.

### BottomNav.tsx
- **Accessibility:** Nav items should have `aria-current="page"` (or "true") when active for current page indication.

### figma/ImageWithFallback.tsx
- **Code quality:** Uses `React.ImgHTMLAttributes<HTMLImageElement>`; `alt` can be undefined (fallback div shows "Error loading image").
- **TypeScript:** Props spread and rest handled; optional `alt` is acceptable but consider requiring `alt` for non-decorative images.
- **Figma/export:** Component is generic; no Figma-specific bloat in this file.

---

## 3. UI COMPONENTS (src/app/components/ui/)

### ui/utils.ts
- **Code quality:** Only re-exports `cn` (clsx + tailwind-merge); duplicate of local logic if textarea or others re-export same—actually single implementation. No issues.

### ui/use-mobile.ts
- **Code quality:** `MOBILE_BREAKPOINT` constant; `!!isMobile` can collapse undefined to false. Fine.

### ui/button.tsx, input.tsx, label.tsx, switch.tsx, etc. (Radix-based)
- **Code quality:** Generally follow shadcn/ui patterns; "use client" where needed.
- **Accessibility:** Radix primitives provide a11y; ensure form pages use Label + Input association.

### ui/skeleton.tsx
- **TypeScript:** Uses `React.ComponentProps<"div">` but file may not import `React` (only `cn` imported)—will fail at runtime if React is not in scope. **Fix:** Add `import * as React from "react"` or use `React.ComponentProps` only when React is already imported globally (e.g. via JSX transform).

### ui/sonner.tsx
- **Code quality:** Theme hardcoded to `"dark"` with comment; CSS variables for toaster. Acceptable.

### ui/form.tsx
- **Code quality:** useFormField can throw if used outside FormField; error check order (fieldContext vs itemContext) and getFieldState usage are correct.

### ui/textarea.tsx
- **Code quality:** Duplicate of `utils.ts` in same folder—textarea imports `cn` from `./utils`, which is correct; no duplicate of cn in textarea file. No issues.

### ui/collapsible.tsx
- **Code quality:** No `cn` or className on primitives; minimal. No issues.

### ui/dialog.tsx, sheet.tsx, alert-dialog.tsx
- **Accessibility:** Radix provides focus trap and roles; Close button has `sr-only` "Close" text. Good.

### ui/table.tsx
- **Semantics:** Table structure is correct; ensure caption is used where needed for context.

### ui/progress.tsx
- **Code quality:** Progress indicator uses inline `style={{ transform: ... }}`; acceptable for dynamic value.

### ui/tooltip.tsx
- **Code quality:** Each Tooltip wraps its own TooltipProvider; may create many providers if many tooltips. Consider a single provider at root.

---

## 4. HOOKS

### useTasks.ts
- **Code quality:** `loadTasks` is used in `useEffect` with empty deps; `loadTasks` is recreated every render so effect runs once—correct but could add `loadTasks` to deps and wrap in useCallback to satisfy exhaustive-deps and avoid stale closure if loadTasks ever depended on props/state.
- **TypeScript:** Task interface is clear; API return types could be typed (e.g. `getTasks()` return type).

---

## 5. UTILS

### supabase.ts
- **Code quality:** Thin client creation; depends on `/utils/supabase/info` (projectId, publicAnonKey). No issues.

### api.ts
- **Code quality:** `errorData: any` in catch; `saveTask(task: any)`, `saveProject(project: any)`, `updateTask(updates: any)`—weak typing.
- **TypeScript:** Replace `any` with shared types (e.g. `Task`, `Project`) from hooks or a types file.

---

## 6. SUMMARY BY CATEGORY

### Code quality (high impact)
- **Login.tsx:** Unused `Phone` import; Sign up / Need account buttons no handlers; Apple loading state bug.
- **Payment.tsx:** Unused `BarChart3`; untyped catch.
- **Settings.tsx:** Delete-all-data using anon key instead of user token; hardcoded profile.
- **AuthGuard.tsx:** User/session typed as `any`; effect deps.
- **ErrorBoundary.tsx:** `errorInfo: any`.
- **api.ts:** Multiple `any` for task/project/updates and errorData.
- **Skeleton:** Missing React import if using `React.ComponentProps`.

### Animation
- **SplashScreen.tsx:** `backgroundPosition` on gradient text has no visible effect—remove or replace.
- **TaskDetails.tsx:** AnimatePresence height auto can be janky; consider overflow + fixed height or different strategy.
- **NotificationPermissions.tsx:** No transitions vs rest of onboarding.

### TypeScript
- **Any types:** Login (error), Payment (error), AuthGuard (user, session), ErrorBoundary (errorInfo), AIChat (window, event), api.ts (task, project, updates, errorData).
- **Stricter types:** Task/Project in api and hooks; Supabase User/Session in AuthGuard.

### Accessibility
- **Missing aria-labels:** Login (Sign in, Sign up, Info), TopBar (back), LoadingSpinner, FloatingAIButton, DemoModeBanner (dismiss), AIChat (voice, input area).
- **Missing aria-current:** BottomNav active item.
- **Missing aria-selected:** Today calendar day, MonthView calendar, CalendarCard days.
- **Modals:** Settings delete/sign-out modals—verify focus trap and aria-modal.
- **Live regions:** AIChat message list; VoiceAssistant transcript/response.

### Performance
- **Re-renders:** TaskCard not memoized; Progress/WeekView/Today hardcoded data recreated.
- **Constants:** Move variants and static data outside components or memoize where appropriate.

### UI/UX
- **Broken or incomplete flows:** Sign up button does nothing; Delete all data may use wrong auth; Quiet Hours not saved; Voice assistant fully mocked; Task details ignore route id.
- **Error handling:** AIChat and Payment could show clearer error states and retry.

### Figma / export artifacts
- **Today.tsx / Progress.tsx:** Long Unsplash URLs with `utm_source=figma&utm_medium=referral`; consider local or shorter URLs.
- **Inline styles:** Various `style={{ backgroundColor: color }}` and safe-area insets—acceptable; no heavy inline style bloat.

---

## 7. RECOMMENDED FIX ORDER

1. **Critical:** AuthGuard user/session types; Settings delete endpoint auth; Login Apple loading and Sign up handlers.
2. **High:** api.ts and AuthGuard TypeScript types; skeleton React import; ErrorBoundary errorInfo type.
3. **Medium:** Accessibility (aria-labels, aria-current, aria-selected, live regions); SplashScreen animation fix; memoize TaskCard and constants.
4. **Low:** Unused imports (Phone, BarChart3); replace `any` in catch blocks; BottomNav aria-current; modal focus.

End of audit.
