import { FormTemplateBuilder } from "@/components/form-builder/FormTemplateBuilder";

export default function EditFormTemplatePage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <FormTemplateBuilder params={params} />
        </div>
    );
}
