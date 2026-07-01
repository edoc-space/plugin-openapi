# @edoc-space/plugin-openapi

[English](./README.md) | [Русский](./README_RU.md)

OpenAPI reference component for E-Doc MDX pages.

Use it when a documentation page needs to render an OpenAPI JSON specification without writing the endpoint list by hand.

## Installation

Install the plugin into the E-Doc local plugin overlay, not into the core application package:

```bash
cd local/plugins
yarn add @edoc-space/plugin-openapi
```

Or with npm:

```bash
cd local/plugins
npm install @edoc-space/plugin-openapi
```

## Usage

Put the specification into `local/storage/edoc/static`, for example:

```text
local/storage/edoc/static/openapi.json
```

Then import the component from an `.mdx` page:

```mdx
import { OpenApi } from '@edoc-space/plugin-openapi'

<OpenApi source="/storage/edoc/static/openapi.json" />
```

The package imports its CSS from the entrypoint. E-Doc resolves the package from `local/plugins/node_modules`.

You can also pass operations directly:

```mdx
<OpenApi
  title="Project API"
  operations={[
    {
      method: 'get',
      path: '/users',
      summary: 'List users',
      tags: ['Users'],
      responses: {
        '200': { description: 'User list' },
      },
    },
  ]}
/>
```

## Props

```ts
type OpenApiProps = {
  title?: string;
  source?: string;
  operations?: OpenApiOperation[];
  groupBy?: 'tag' | 'none';
  showSearch?: boolean;
  defaultExpanded?: boolean;
};
```

## Local Development

This repository uses the same package shape as the published npm package:

```bash
yarn install
yarn typecheck
yarn build
npm pack --dry-run
```

Before publishing, make sure the dry-run output contains only `dist`, `README.md`, `README_RU.md`, `LICENSE`, and package metadata.
