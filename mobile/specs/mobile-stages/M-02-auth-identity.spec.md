# Mobile Stage M-02 — Authentication & Onboarding Screens

- **Kit Task ID**: `T-10.2`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 2 — Identity and access` (`CP-2`)
- **Use Cases**: [UC-01](../use-cases/UC-01.md) (Register), [UC-02](../use-cases/UC-02.md) (Verify phone OTP), [UC-03](../use-cases/UC-03.md) (Log in), [UC-04](../use-cases/UC-04.md) (Refresh & log out), [UC-05](../use-cases/UC-05.md) (Reset password)
- **Target Paths**: `mobile/src/app/(auth)/`, `mobile/src/features/auth/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Welcome | `(auth)/welcome.tsx` | `Welcome.dc.html` | Nilami value proposition, *Create account*, *Log in*, *Browse as guest* |
| Create Account | `(auth)/register.tsx` | `Register.dc.html` | Full name, Pakistan phone (`+92`), email, password, terms acceptance checkbox |
| Verify Phone (OTP) | `(auth)/verify-otp.tsx` | `VerifyOtp.dc.html` | 6-box numeric OTP input, auto-advance/paste support, **60 s** resend countdown timer |
| Log In | `(auth)/login.tsx` | `Login.dc.html` | Phone or email + password, *Forgot password?* link, lockout/rate-limit error display |
| Reset Password | `(auth)/reset-password.tsx` | `ResetPassword.dc.html` | Request reset OTP → 6-box OTP verification → set new password |

---

## 2. Business & UX Rules

1. **Forms & Validation**: All auth forms use `react-hook-form` + `zodResolver` matching Backend Stage 2 DTO rules so client and server validation messages match in English and Urdu.
2. **OTP Resend Timer**: Resend countdown is strictly **60 seconds** (aligned between spec and prototype). Respect backend OTP lockout/attempt limits (`EC-16`, `EC-17`).
3. **Token Lifecycle**: Store `accessToken` and `refreshToken` in `expo-secure-store` (`secureStorage`), attach `X-Device-Id`, and hydrate `useAuthStore` user profile upon verification/login.
4. **Accessibility**: Input borders `line-strong`, focus ring `2px focus`, error state `danger` border + `danger` message text, primary submit button `52px` (`ink` / `on-ink`).

---

## 3. Acceptance Checklist

- [ ] End-to-end flow `Welcome → Register → Verify OTP → Home` works on physical device / Expo Go
- [ ] Login, token refresh (`UC-04`), logout, and password reset (`UC-05`) tested with RNTL form & flow tests
- [ ] All copy loaded from `en` and `ur` translation files
- [ ] `pnpm --dir mobile run verify` green
