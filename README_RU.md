# @edoc-space/plugin-openapi

[English](./README.md) | [Русский](./README_RU.md)

Компонент OpenAPI reference для MDX-страниц E-Doc.

Используйте его, когда странице документации нужно вывести OpenAPI JSON-спецификацию без ручного описания списка endpoints.

## Установка

Устанавливайте плагин в пользовательский слой E-Doc `local/plugins`, а не в core `package.json` приложения:

```bash
cd local/plugins
yarn add @edoc-space/plugin-openapi
```

Или через npm:

```bash
cd local/plugins
npm install @edoc-space/plugin-openapi
```

## Использование

Положите спецификацию в `local/storage/edoc/static`, например:

```text
local/storage/edoc/static/openapi.json
```

Затем импортируйте компонент на `.mdx` странице:

```mdx
import { OpenApi } from '@edoc-space/plugin-openapi'

<OpenApi source="/storage/edoc/static/openapi.json" />
```

Пакет сам подключает CSS из entrypoint. E-Doc резолвит пакет из `local/plugins/node_modules`.

Также можно передать список operations напрямую:

```mdx
<OpenApi
  title="API проекта"
  operations={[
    {
      method: 'get',
      path: '/users',
      summary: 'Список пользователей',
      tags: ['Пользователи'],
      responses: {
        '200': { description: 'Список пользователей' },
      },
    },
  ]}
/>
```

## Свойства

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

## Локальная Разработка

Репозиторий использует ту же структуру пакета, что и опубликованная npm-версия:

```bash
yarn install
yarn typecheck
yarn build
npm pack --dry-run
```

Перед публикацией проверьте, что dry-run выводит только `dist`, `README.md`, `README_RU.md`, `LICENSE` и metadata пакета.
