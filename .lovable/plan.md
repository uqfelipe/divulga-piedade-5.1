
# Fix Modal Positioning for All Admin Modals

## Current State

After auditing all admin components, here are the modals and their status:

| Component | Modal | Status |
|---|---|---|
| AdminUsers.tsx | Ban detail modal | Already fixed (createPortal) |
| AdminSellItems.tsx — ReportsTab | Clear reports dialog | Already fixed (custom className) |
| AdminSellItems.tsx — ReportsTab | Delete item dialog | Already fixed (custom className) |
| AdminAdvertisements.tsx | Delete/reject promo | Already fixed (uses ElegantAlert) |
| **AdminBusinesses.tsx** | **Delete business AlertDialog** | Needs fix |
| **AdminSellItems.tsx — ListingsTab** | **Ban seller AlertDialog** | Needs fix |

Only 2 modals need to be fixed.

## What Will Be Changed

### 1. `src/components/admin/AdminBusinesses.tsx`

The `AlertDialogContent` for deleting a business has no custom class. Add the centering class:

```tsx
<AlertDialogContent className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
```

### 2. `src/components/admin/AdminSellItems.tsx`

The `AlertDialogContent` for banning a seller (inside `ListingsTab`) has no custom class. Add the same centering class:

```tsx
<AlertDialogContent className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-md">
```

## Files Modified

| File | Change |
|---|---|
| `src/components/admin/AdminBusinesses.tsx` | Add centering className to `AlertDialogContent` |
| `src/components/admin/AdminSellItems.tsx` | Add centering className to ban seller `AlertDialogContent` |

## Technical Details

The `AlertDialogContent` component from Radix UI has the same positioning issue as `DialogContent` — when an ancestor element has a CSS `transform` applied (common with framer-motion animations used in the admin panel tabs/pages), `position: fixed` becomes relative to that ancestor instead of the viewport. Adding `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2` via Tailwind overrides the default classes and forces true viewport centering. This matches the pattern already applied to the working modals in `AdminSellItems.tsx` ReportsTab.
