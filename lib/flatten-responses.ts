import { prisma } from "@/lib/prisma";

/**
 * Flatten a submission's JSON data into relational FormResponse records
 * This is called when a submission is APPROVED
 */
export async function flattenSubmissionToFormResponses(
    submissionId: string,
    formId: string,
    userId: string,
    region: string | null,
    formSchema: any[], // The form's field definitions
    submissionData: Record<string, any>, // The user's answers
    submittedAt: Date
) {
    const responses: any[] = [];

    for (const field of formSchema) {
        const fieldValue = submissionData[field.id];

        if (fieldValue === undefined || fieldValue === null) continue;

        // Handle different field types
        if (field.type === "grid" && Array.isArray(fieldValue)) {
            // Grid/Table data - create one response per cell
            fieldValue.forEach((row: Record<string, any>, rowIndex: number) => {
                if (!field.columns) return;

                field.columns.forEach((column: any) => {
                    const cellValue = row[column.id];
                    if (cellValue === undefined || cellValue === null) return;

                    responses.push({
                        submissionId,
                        formId,
                        userId,
                        region,
                        fieldId: field.id,
                        fieldLabel: field.label,
                        fieldType: "grid",
                        rowIndex,
                        columnId: column.id,
                        columnLabel: column.label,
                        textValue: column.type === "text" ? String(cellValue) : null,
                        numericValue: column.type === "number" ? parseFloat(cellValue) : null,
                        dateValue: column.type === "date" ? new Date(cellValue) : null,
                        submittedAt,
                    });
                });
            });
        } else {
            // Simple field types (text, number, date, select)
            const response: any = {
                submissionId,
                formId,
                userId,
                region,
                fieldId: field.id,
                fieldLabel: field.label,
                fieldType: field.type,
                submittedAt,
            };

            // Store value in appropriate column
            switch (field.type) {
                case "number":
                    response.numericValue = parseFloat(fieldValue);
                    break;
                case "date":
                    response.dateValue = new Date(fieldValue);
                    break;
                default: // text, select
                    response.textValue = String(fieldValue);
            }

            responses.push(response);
        }
    }

    // Batch insert all responses
    if (responses.length > 0) {
        await prisma.formResponse.createMany({
            data: responses,
        });
    }

    return responses.length;
}

/**
 * Delete flattened responses when a submission is unapproved or deleted
 */
export async function deleteFormResponses(submissionId: string) {
    await prisma.formResponse.deleteMany({
        where: { submissionId },
    });
}
