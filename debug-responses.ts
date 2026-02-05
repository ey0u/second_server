import { prisma } from './lib/prisma';

async function checkResponses() {
    const formId = 'cmkv9dhov0001xb6kr6wfd2f6';
    console.log(`Checking responses for form: ${formId}`);

    try {
        const responses = await prisma.formResponse.findMany({
            where: { formId },
            select: {
                id: true,
                submissionId: true,
                fieldId: true,
                fieldType: true,
                rowIndex: true,
                columnId: true,
                textValue: true,
            }
        });

        console.log(`Total responses found: ${responses.length}`);

        // Group by submission+field
        const groups: Record<string, number> = {};
        responses.forEach(r => {
            if (r.fieldType === 'grid') {
                const key = `${r.submissionId}_${r.fieldId}`;
                groups[key] = (groups[key] || 0) + 1;
            }
        });

        console.log("Grid Groups (submissionId_fieldId -> count):");
        Object.entries(groups).forEach(([key, count]) => {
            console.log(`${key}: ${count} rows`);
        });

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await prisma.$disconnect();
    }
}

checkResponses();
