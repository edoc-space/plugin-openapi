import React from 'react';
import './style.css';

export type OpenApiMethod = 'get' | 'post' | 'put' | 'patch' | 'delete' | 'options' | 'head' | 'trace';

export type OpenApiSchemaObject = {
  $ref?: string;
  type?: string;
  format?: string;
  description?: string;
  enum?: unknown[];
  items?: OpenApiSchemaObject;
  properties?: Record<string, OpenApiSchemaObject>;
  required?: string[];
};

export type OpenApiParameterObject = {
  name: string;
  in: string;
  required?: boolean;
  description?: string;
  schema?: OpenApiSchemaObject;
};

export type OpenApiMediaTypeObject = {
  schema?: OpenApiSchemaObject;
};

export type OpenApiRequestBodyObject = {
  description?: string;
  required?: boolean;
  content?: Record<string, OpenApiMediaTypeObject>;
};

export type OpenApiResponseObject = {
  description?: string;
  content?: Record<string, OpenApiMediaTypeObject>;
};

export type OpenApiOperation = {
  method: string;
  path: string;
  summary?: string;
  description?: string;
  tags?: string[];
  operationId?: string;
  parameters?: OpenApiParameterObject[];
  requestBody?: OpenApiRequestBodyObject;
  responses?: Record<string, OpenApiResponseObject>;
};

export type OpenApiProps = {
  title?: string;
  source?: string;
  operations?: OpenApiOperation[];
  groupBy?: 'tag' | 'none';
  showSearch?: boolean;
  defaultExpanded?: boolean;
};

type OpenApiSpec = {
  info?: {
    title?: string;
    version?: string;
  };
  paths?: Record<string, OpenApiPathItemObject>;
};

type OpenApiPathItemObject = Partial<Record<OpenApiMethod, OpenApiOperationObject>> & {
  parameters?: OpenApiParameterObject[];
};

type OpenApiOperationObject = {
  summary?: string;
  description?: string;
  tags?: string[];
  operationId?: string;
  parameters?: OpenApiParameterObject[];
  requestBody?: OpenApiRequestBodyObject;
  responses?: Record<string, OpenApiResponseObject>;
};

type LoadState = {
  loading: boolean;
  error: string | null;
  title: string | null;
  version: string | null;
  operations: OpenApiOperation[];
};

type OperationGroup = {
  title: string;
  operations: OpenApiOperation[];
};

const methods: OpenApiMethod[] = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head', 'trace'];

export function OpenApi({
  title,
  source,
  operations = [],
  groupBy = 'tag',
  showSearch = true,
  defaultExpanded = false,
}: OpenApiProps) {
  const [query, setQuery] = React.useState('');
  const [state, setState] = React.useState<LoadState>({
    loading: false,
    error: null,
    title: null,
    version: null,
    operations: [],
  });

  React.useEffect(() => {
    if (!source || operations.length > 0) {
      setState({ loading: false, error: null, title: null, version: null, operations: [] });
      return undefined;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: null }));

    fetch(source, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`OpenAPI source returned ${response.status}`);
        }

        return response.json() as Promise<unknown>;
      })
      .then((payload) => {
        if (controller.signal.aborted) {
          return;
        }

        const spec = normalizeSpec(payload);
        setState({
          loading: false,
          error: null,
          title: spec.info?.title ?? null,
          version: spec.info?.version ?? null,
          operations: operationsFromSpec(spec),
        });
      })
      .catch((exception: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          loading: false,
          error: exception instanceof Error ? exception.message : 'Не удалось загрузить OpenAPI спецификацию.',
          title: null,
          version: null,
          operations: [],
        });
      });

    return () => controller.abort();
  }, [source, operations.length]);

  const effectiveOperations = operations.length > 0 ? operations : state.operations;
  const visibleOperations = React.useMemo(
    () => filterOperations(effectiveOperations, query),
    [effectiveOperations, query],
  );
  const effectiveTitle = title || state.title || 'API Reference';
  const groupedOperations = React.useMemo(
    () => groupOperations(visibleOperations, groupBy),
    [visibleOperations, groupBy],
  );

  return (
    <section className="edoc-openapi">
      <header className="edoc-openapi__header">
        <div>
          <p className="edoc-plugin-eyebrow">OpenAPI</p>
          <h2>{effectiveTitle}</h2>
          {state.version ? <p className="edoc-openapi__version">Версия {state.version}</p> : null}
        </div>
        {source ? <a href={source}>Спецификация</a> : null}
      </header>

      {showSearch && effectiveOperations.length > 3 ? (
        <label className="edoc-openapi__search">
          <span>Фильтр API</span>
          <input
            type="search"
            value={query}
            placeholder="Метод, путь, тег или описание"
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
      ) : null}

      {state.loading ? <p className="edoc-openapi__empty">Загружаем спецификацию...</p> : null}
      {state.error ? <p className="edoc-openapi__error">{state.error}</p> : null}

      {!state.loading && effectiveOperations.length === 0 && !state.error ? (
        <p className="edoc-openapi__empty">Добавьте список operations или подключите источник спецификации.</p>
      ) : null}

      {effectiveOperations.length > 0 && visibleOperations.length === 0 ? (
        <p className="edoc-openapi__empty">По этому фильтру endpoints не найдены.</p>
      ) : null}

      {groupedOperations.length > 0 ? (
        <div className="edoc-openapi__groups">
          {groupedOperations.map((group) => (
            <section className="edoc-openapi__group" key={group.title}>
              {groupBy === 'tag' ? (
                <h3>
                  {group.title}
                  <span>{group.operations.length}</span>
                </h3>
              ) : null}
              <div className="edoc-openapi__operations">
                {group.operations.map((operation) => (
                  <OperationCard
                    operation={operation}
                    defaultExpanded={defaultExpanded}
                    key={`${operation.method}:${operation.path}:${operation.operationId ?? ''}`}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function ApiReference(props: OpenApiProps) {
  return <OpenApi {...props} />;
}

function OperationCard({
  operation,
  defaultExpanded,
}: {
  operation: OpenApiOperation;
  defaultExpanded: boolean;
}) {
  const hasDetails = hasOperationDetails(operation);

  return (
    <article className="edoc-openapi__operation">
      <div className="edoc-openapi__route">
        <span data-method={operation.method.toLowerCase()}>{operation.method.toUpperCase()}</span>
        <code>{operation.path}</code>
      </div>
      {operation.summary ? <h4>{operation.summary}</h4> : null}
      {operation.description ? <p>{operation.description}</p> : null}
      {operation.operationId ? <code className="edoc-openapi__operation-id">{operation.operationId}</code> : null}
      {operation.tags?.length ? (
        <div className="edoc-openapi__tags">
          {operation.tags.map((tag) => <small key={tag}>{tag}</small>)}
        </div>
      ) : null}

      {hasDetails ? (
        <details className="edoc-openapi__details" open={defaultExpanded}>
          <summary>Детали endpoint</summary>
          <OperationDetails operation={operation} />
        </details>
      ) : null}
    </article>
  );
}

function OperationDetails({ operation }: { operation: OpenApiOperation }) {
  return (
    <div className="edoc-openapi__details-content">
      {operation.parameters?.length ? (
        <section className="edoc-openapi__subsection">
          <h5>Parameters</h5>
          <div className="edoc-openapi__table-wrap">
            <table className="edoc-openapi__table">
              <thead>
                <tr>
                  <th>Имя</th>
                  <th>Где</th>
                  <th>Тип</th>
                  <th>Описание</th>
                </tr>
              </thead>
              <tbody>
                {operation.parameters.map((parameter) => (
                  <tr key={`${parameter.in}:${parameter.name}`}>
                    <td>
                      <code>{parameter.name}</code>
                      {parameter.required ? <strong>required</strong> : null}
                    </td>
                    <td>{parameter.in}</td>
                    <td>{schemaLabel(parameter.schema)}</td>
                    <td>{parameter.description ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {operation.requestBody ? (
        <section className="edoc-openapi__subsection">
          <h5>Request body</h5>
          {operation.requestBody.description ? <p>{operation.requestBody.description}</p> : null}
          <MediaTypes content={operation.requestBody.content} />
        </section>
      ) : null}

      {operation.responses ? (
        <section className="edoc-openapi__subsection">
          <h5>Responses</h5>
          <div className="edoc-openapi__responses">
            {Object.entries(operation.responses).map(([status, response]) => (
              <article className="edoc-openapi__response" key={status}>
                <div>
                  <code>{status}</code>
                  {response.description ? <span>{response.description}</span> : null}
                </div>
                <MediaTypes content={response.content} />
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function MediaTypes({ content }: { content?: Record<string, OpenApiMediaTypeObject> }) {
  if (!content || Object.keys(content).length === 0) {
    return null;
  }

  return (
    <div className="edoc-openapi__media">
      {Object.entries(content).map(([mediaType, media]) => (
        <div className="edoc-openapi__media-item" key={mediaType}>
          <code>{mediaType}</code>
          <SchemaSummary schema={media.schema} />
        </div>
      ))}
    </div>
  );
}

function SchemaSummary({ schema }: { schema?: OpenApiSchemaObject }) {
  if (!schema) {
    return <span>schema</span>;
  }

  const properties = schema.properties ? Object.entries(schema.properties) : [];

  return (
    <div className="edoc-openapi__schema">
      <span>{schemaLabel(schema)}</span>
      {schema.description ? <p>{schema.description}</p> : null}
      {properties.length > 0 ? (
        <ul>
          {properties.slice(0, 8).map(([name, property]) => (
            <li key={name}>
              <code>{name}</code>
              <span>{schemaLabel(property)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function normalizeSpec(payload: unknown): OpenApiSpec {
  if (!isRecord(payload)) {
    return {};
  }

  const info = isRecord(payload.info)
    ? { title: stringValue(payload.info.title), version: stringValue(payload.info.version) }
    : undefined;

  const paths = isRecord(payload.paths)
    ? Object.fromEntries(
      Object.entries(payload.paths)
        .filter(([, value]) => isRecord(value))
        .map(([path, value]) => [path, normalizePathItem(value as Record<string, unknown>)]),
    )
    : undefined;

  return { info, paths };
}

function normalizePathItem(pathItem: Record<string, unknown>): OpenApiPathItemObject {
  const normalized: OpenApiPathItemObject = {};
  const sharedParameters = parameterList(pathItem.parameters);

  if (sharedParameters) {
    normalized.parameters = sharedParameters;
  }

  for (const method of methods) {
    const operation = pathItem[method];
    if (!isRecord(operation)) {
      continue;
    }

    const operationParameters = [
      ...(sharedParameters ?? []),
      ...(parameterList(operation.parameters) ?? []),
    ];

    normalized[method] = {
      summary: stringValue(operation.summary),
      description: stringValue(operation.description),
      operationId: stringValue(operation.operationId),
      tags: stringList(operation.tags),
      parameters: operationParameters.length > 0 ? operationParameters : undefined,
      requestBody: normalizeRequestBody(operation.requestBody),
      responses: normalizeResponses(operation.responses),
    };
  }

  return normalized;
}

function operationsFromSpec(spec: OpenApiSpec): OpenApiOperation[] {
  if (!spec.paths) {
    return [];
  }

  const operations: OpenApiOperation[] = [];

  for (const [path, pathItem] of Object.entries(spec.paths)) {
    for (const method of methods) {
      const operation = pathItem[method];
      if (!operation) {
        continue;
      }

      operations.push({
        method,
        path,
        summary: operation.summary,
        description: operation.description,
        operationId: operation.operationId,
        tags: operation.tags,
        parameters: operation.parameters,
        requestBody: operation.requestBody,
        responses: operation.responses,
      });
    }
  }

  return operations;
}

function groupOperations(operations: OpenApiOperation[], groupBy: 'tag' | 'none'): OperationGroup[] {
  if (groupBy === 'none') {
    return [{ title: 'Operations', operations }];
  }

  const groups = new Map<string, OpenApiOperation[]>();

  for (const operation of operations) {
    const tags = operation.tags?.length ? operation.tags : ['Без тега'];

    for (const tag of tags) {
      groups.set(tag, [...(groups.get(tag) ?? []), operation]);
    }
  }

  return Array.from(groups.entries()).map(([title, operations]) => ({ title, operations }));
}

function filterOperations(operations: OpenApiOperation[], query: string): OpenApiOperation[] {
  const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
  if (normalizedQuery === '') {
    return operations;
  }

  return operations.filter((operation) => {
    const haystack = [
      operation.method,
      operation.path,
      operation.summary,
      operation.description,
      operation.operationId,
      ...(operation.tags ?? []),
      ...(operation.parameters ?? []).map((parameter) => `${parameter.name} ${parameter.description ?? ''}`),
    ].join(' ').toLocaleLowerCase('ru-RU');

    return haystack.includes(normalizedQuery);
  });
}

function hasOperationDetails(operation: OpenApiOperation): boolean {
  return Boolean(
    operation.parameters?.length
    || operation.requestBody
    || (operation.responses && Object.keys(operation.responses).length > 0),
  );
}

function normalizeRequestBody(value: unknown): OpenApiRequestBodyObject | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  return {
    description: stringValue(value.description),
    required: value.required === true,
    content: normalizeMediaTypes(value.content),
  };
}

function normalizeResponses(value: unknown): Record<string, OpenApiResponseObject> | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const responses = Object.fromEntries(
    Object.entries(value)
      .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1]))
      .map(([status, response]) => [status, normalizeResponse(response)]),
  );

  return Object.keys(responses).length > 0 ? responses : undefined;
}

function normalizeResponse(value: Record<string, unknown>): OpenApiResponseObject {
  return {
    description: stringValue(value.description),
    content: normalizeMediaTypes(value.content),
  };
}

function normalizeMediaTypes(value: unknown): Record<string, OpenApiMediaTypeObject> | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const content = Object.fromEntries(
    Object.entries(value)
      .filter(([, media]) => isRecord(media))
      .map(([mediaType, media]) => [
        mediaType,
        { schema: normalizeSchema((media as Record<string, unknown>).schema) },
      ]),
  );

  return Object.keys(content).length > 0 ? content : undefined;
}

function parameterList(value: unknown): OpenApiParameterObject[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const parameters = value.map(normalizeParameter).filter((item): item is OpenApiParameterObject => item !== null);

  return parameters.length > 0 ? parameters : undefined;
}

function normalizeParameter(value: unknown): OpenApiParameterObject | null {
  if (!isRecord(value)) {
    return null;
  }

  const name = stringValue(value.name);
  const location = stringValue(value.in);
  if (!name || !location) {
    return null;
  }

  return {
    name,
    in: location,
    required: value.required === true,
    description: stringValue(value.description),
    schema: normalizeSchema(value.schema),
  };
}

function normalizeSchema(value: unknown): OpenApiSchemaObject | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const properties = isRecord(value.properties)
    ? Object.fromEntries(
      Object.entries(value.properties)
        .map(([name, property]) => [name, normalizeSchema(property)])
        .filter((entry): entry is [string, OpenApiSchemaObject] => entry[1] !== undefined),
    )
    : undefined;

  return {
    $ref: stringValue(value.$ref),
    type: stringValue(value.type),
    format: stringValue(value.format),
    description: stringValue(value.description),
    enum: Array.isArray(value.enum) ? value.enum : undefined,
    items: normalizeSchema(value.items),
    properties: properties && Object.keys(properties).length > 0 ? properties : undefined,
    required: stringList(value.required),
  };
}

function schemaLabel(schema?: OpenApiSchemaObject): string {
  if (!schema) {
    return 'schema';
  }

  if (schema.$ref) {
    return schema.$ref.split('/').pop() || schema.$ref;
  }

  if (schema.enum?.length) {
    return schema.enum.map((item) => String(item)).join(' | ');
  }

  if (schema.type === 'array') {
    return `${schemaLabel(schema.items)}[]`;
  }

  if (schema.type === 'object' && schema.properties) {
    return 'object';
  }

  if (schema.type) {
    return schema.format ? `${schema.type}:${schema.format}` : schema.type;
  }

  return 'schema';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function stringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const items = value.filter((item): item is string => typeof item === 'string' && item.trim() !== '').map((item) => item.trim());

  return items.length > 0 ? items : undefined;
}
