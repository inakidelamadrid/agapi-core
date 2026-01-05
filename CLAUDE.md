# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`@agapi/core` is a framework-agnostic TypeScript library providing core models and utilities for the Agapi ecosystem. It exports two primary modules:

- **POS Module** (`src/pos/`): Point of Sale models and utilities for carts, orders, and products
- **Providers Module** (`src/providers/`): Provider directory models for managing suppliers and business contacts

The package is built as a library with multiple entry points for tree-shaking optimization.

## Build System & Commands

### Development Commands

```bash
# Build the library (outputs to dist/)
npm run build

# Watch mode for development
npm run dev

# Type checking (does not emit files)
npm run type-check

# Run all tests
npm run test

# Pre-publish checks (type-check + build + test)
npm run prepublishOnly
```

### Build Configuration

The project uses **Vite** for building with three separate entry points:
- `src/index.ts` → `dist/index.{mjs,cjs}` (main export, includes all modules)
- `src/pos/index.ts` → `dist/pos.{mjs,cjs}` (POS module only)
- `src/providers/index.ts` → `dist/providers.{mjs,cjs}` (Providers module only)

Each entry point generates:
- ESM format (`.mjs`)
- CommonJS format (`.cjs`)
- TypeScript declarations (`.d.ts`) with rollup types

Configuration in `vite.config.ts` uses `vite-plugin-dts` for declaration generation.

### Testing

Uses **Vitest** with configuration in `vitest.config.ts`:
- Node environment
- Coverage via V8 provider
- Excludes index files from coverage
- Test files in `tests/` directory mirror `src/` structure

## Code Architecture

### Module Structure

```
src/
├── index.ts                    # Main barrel export (re-exports all modules)
├── pos/
│   ├── index.ts               # POS barrel export
│   ├── product.ts             # Product models
│   ├── cart.ts                # Cart & CartItem interfaces
│   ├── cart-calculations.ts   # Cart calculation utilities
│   ├── cart-utils.ts          # Cart item manipulation utilities
│   ├── order.ts               # Order models & enums
│   └── order-calculations.ts  # Order calculation utilities
└── providers/
    ├── index.ts               # Providers barrel export
    ├── provider.ts            # Provider model
    ├── contact.ts             # Contact model
    └── address.ts             # Address model
```

### Key Architectural Patterns

#### 1. Immutable Operations
All utility functions in `cart-utils.ts` and calculation functions return new objects/arrays rather than mutating inputs. This is critical for React/state management integration.

**Example:**
```typescript
// addProductToCart returns a NEW array, doesn't mutate items
const newItems = addProductToCart(items, product);
```

#### 2. Tax Rate Differences (IMPORTANT)

The codebase has **different tax rates** for Carts vs Orders:

- **Cart Tax**: Always **10%** (`CART_TAX_RATE = 0.1` in `cart-calculations.ts`)
- **Order Tax**: **16%** (`ORDER_TAX_RATE = 0.16` in `order-calculations.ts`), but **only applied when `status === OrderStatus.COMPLETED`**

This is intentional business logic, not a bug. When working on cart/order features:
- Do not "normalize" these rates
- Cart tax is always applied during shopping
- Order tax only applies when completing/finalizing an order

#### 3. Calculation Precision

All monetary calculations use `Math.round(amount * 100) / 100` to avoid floating-point precision errors. Maintain this pattern when adding new calculation utilities.

#### 4. Interface Extensions

`CartItem` extends `OrderItem` with an optional `id` and required `product`:
```typescript
export interface CartItem extends Omit<OrderItem, "id"> {
  id?: string;        // Optional until persisted
  product: Product;   // Full product object reference
}
```

When converting carts to orders, the `product` reference is flattened to `productId` and `productName` in `OrderItem`.

#### 5. Pure TypeScript Interfaces

All models are pure TypeScript interfaces with **no framework dependencies**. The library has zero runtime dependencies. Keep it this way - do not add external packages for models or utilities.

## Development Workflow

### Adding New Features

1. **Models**: Add interfaces to appropriate module file (`product.ts`, `order.ts`, etc.)
2. **Utilities**: Create companion calculation/utility files following existing patterns
3. **Exports**: Update the module's `index.ts` barrel export
4. **Tests**: Add test file in `tests/` mirroring the source structure
5. **Type Check**: Run `npm run type-check` before building
6. **Build**: Verify with `npm run build` that all entry points compile

### Modifying Calculations

When changing calculation logic:
1. Update the function in `*-calculations.ts`
2. Update corresponding tests in `tests/`
3. Check that rounding behavior is preserved (`Math.round(x * 100) / 100`)
4. Verify tax rate constants are correct for the module (10% cart, 16% order)

### Package Exports

The `package.json` exports field defines public API entry points:
```json
{
  ".": "./dist/index.{mjs,cjs}",
  "./pos": "./dist/pos.{mjs,cjs}",
  "./providers": "./dist/providers.{mjs,cjs}"
}
```

Do not add new exports without updating this configuration and rebuilding.

## TypeScript Configuration

- **Target**: ES2020
- **Module**: ESNext with bundler resolution
- **Strict mode**: Enabled
- Source files in `src/`, output to `dist/`
- Tests excluded from TypeScript compilation (handled by Vitest)

## Common Pitfalls

1. **Don't mutate cart items arrays**: Always use utility functions from `cart-utils.ts` which return new arrays
2. **Tax rate confusion**: Remember Cart (10%) vs Order (16%, only when completed)
3. **Precision errors**: Use `Math.round(x * 100) / 100` for all money calculations
4. **Missing exports**: If adding new models/utilities, update the module's `index.ts`
5. **Test structure**: Keep tests in `tests/` directory matching `src/` structure
