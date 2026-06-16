import { FormBuilder } from "@/components/form-builder/FormBuilder";

export default function EditFormPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <FormBuilder params={params} />
        </div>
    );
}
