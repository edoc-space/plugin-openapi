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
export declare function OpenApi({ title, source, operations, groupBy, showSearch, defaultExpanded, }: OpenApiProps): React.JSX.Element;
export declare function ApiReference(props: OpenApiProps): React.JSX.Element;
//# sourceMappingURL=index.d.ts.map