# What exists

Written by `node scripts/index-components.mjs`; do not edit. Reuse before writing.
Props: `node scripts/index-components.mjs DataTable` prints them from the code.

## Components

- `@/app/layouts/AppLayout` AppLayout
- `@/app/layouts/AuthLayout` AuthLayout
- `@/app/layouts/ConsoleLayout` ConsoleLayout
- `@/app/layouts/console/AccountMenu` AccountMenu
- `@/app/layouts/console/PhoneBar` PhoneBar
- `@/app/layouts/console/TopBar` TopBar
- `@/app/providers/AppProviders` AppProviders
- `@/components/form` FormSubmitError, Form, FormActions, FormBody, Preview, FormField, FormFooter, FormGrid, FormSection, RepeatableFields
- `@/components/layout/backdrop` PrintedCard, ShopBackdrop
- `@/components/layout/logo` AppLogo
- `@/components/layout/navbar` Navbar, SidebarToggle, MobileMenuButton, NavTrail, NavbarSearch, UserMenu, NotificationMenu
- `@/components/layout/page` PageContainer, Breadcrumb, PageHeader, PageBar
- `@/components/layout/sidebar` Sidebar, MobileSidebar, SidebarNav, SidebarProvider
- `@/components/layout/tabs` SectionTabs
- `@/components/shared/confirm` ConfirmProvider
- `@/components/shared/error-boundary` ErrorBoundary
- `@/components/shared/pagination` PageNav
- `@/components/shared/receipt` Slip, SlipPart, SlipRow, SlipHead
- `@/components/shared/states` EmptyState, NoResults, ErrorState, AsyncView, OfflineBanner, StatusIllustration
- `@/components/ui/alert` Alert
- `@/components/ui/avatar` Avatar
- `@/components/ui/badge` Badge
- `@/components/ui/button` Button, IconButton
- `@/components/ui/dropdown-menu` DropdownMenu
- `@/components/ui/fields` CheckboxBox, Checkbox, CheckboxGroup, RadioGroup, DateControl, DatePicker, DateRangePicker, Dropdown, Combobox, MultiDropdown, EmailInput, Input, OtpInput, PasswordInput, SearchInput, Textarea
- `@/components/ui/loader` PageLoader, SectionLoader, LoadingOverlay, TopProgressBar, Progress, Spinner
- `@/components/ui/modal` Dialog, Modal, Drawer
- `@/components/ui/skeleton` Skeleton, TextSkeleton, CardSkeleton, FormSkeleton, TableSkeleton, PageSkeleton
- `@/components/ui/toast` Toaster
- `@/components/ui/tooltip` Tooltip

## Hooks

- `@/hooks` useSidebar, useConfirm, useField, usePopup, useControllableState, useDebouncedCallback, useDelayedLoading, useDisclosure, useKeyboardShortcut, useLocalStorage, useMergedRefs, useOnlineStatus, useTheme, useApplyTheme

## Utils and lib

- `@/lib/cn` cn
- `@/lib/lazy` retryImport, isChunkError
- `@/lib/query-client` shouldRetry, queryClient
- `@/utils/date` toIso, parts, isValidIso, todayIso, daysInMonth, addDays, addMonths, weekday, startOfMonth, formatIso, formatTyped, typedPlaceholder, parseTyped, formatMoment
- `@/utils/dom` setNativeValue, downloadCsv

## Features

- `@/features/activity`
- `@/features/auth`
