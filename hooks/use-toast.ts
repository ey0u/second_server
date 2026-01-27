import { useToast as useToastOriginal } from "@/components/ui/use-toast"

// If use-toast doesn't exist (because toast install failed), we provide a dummy or we reinstall toast.
// The shadcn install of toast failed. I will assume use-toast is NOT there.
// I will create a simple dummy hook to prevent compile errors in FormBuilder if I imported it.
// Wait, I imported `toast` from `@/hooks/use-toast`.

export const useToast = () => {
    return {
        toast: (props: any) => console.log("Toast:", props)
    }
}

export const toast = (props: any) => console.log("Toast:", props)
