export type FieldType = "text" | "number" | "date" | "select" | "grid";

export interface FormOption {
    label: string;
    value: string;
}

export interface GridColumn {
    id: string;
    label: string;
    type: "text" | "number";
}

export interface FormField {
    id: string;
    type: FieldType;
    label: string;
    required?: boolean;
    options?: FormOption[]; // For select
    columns?: GridColumn[]; // For grid/table
    rows?: number; // Initial rows for grid
}

export interface FormSchema {
    title: string;
    description?: string;
    fields: FormField[];
}
