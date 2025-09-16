import { cn } from "@utility";
import { CheckCircle, FileText, Loader2 } from "lucide-react";
import { useState } from "react";

interface FileDownloadProps {
    isUploading: boolean
    className?: string
    key?: string,
    token: string,
    fileName: string,
    progress?: number,
    isReadOnly: boolean
}

export function FileDownload({ fileName, progress, isUploading, className, token, isReadOnly }: FileDownloadProps) {
    const [loading, setLoading] = useState<boolean>(isUploading);

    const handleDownloadFile = async () => {
        try {
            setLoading(true);
            const signedUrl = await fetch(`/api/proxy/files/sign-url/${fileName}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!signedUrl.ok) {
                throw new Error('Failed to sign url');
            };

            const body = await signedUrl.json();
            console.log('Res sign url: ', body);

            const res = await fetch(`/api/proxy/files${body.data}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error('Failed to download file');

            const contentDisposition = res.headers.get('content-disposition');
            const filename = contentDisposition?.match(/filename="?([^"]+)"?/)?.[1] || 'file.zip';

            // Create a readable stream and pipe to blob
            const blob = await res.blob();

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

        } catch (e) {
            console.log('Error Download File: ', e);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={cn("bg-muted/50 rounded-lg p-3 border cursor-pointer", className)}
            onClick={(e) => {
                if(!isReadOnly){
                    handleDownloadFile();
                }
            }}>
            <div className="flex items-center gap-3">
                {/* File Icon */}
                <div className="shrink-0">
                    {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    ) : (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <FileText className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="text-sm font-medium truncate">{fileName}</span>
                    </div>

                    {/* Progress Bar */}
                    {isUploading ? <div className="w-full bg-muted rounded-full h-1.5">
                        <div
                            className={cn(
                                "h-1.5 rounded-full transition-all duration-300 ease-out",
                                isUploading ? "bg-blue-500" : "bg-green-500",
                            )}
                            style={{ width: `${Math.min(progress ?? 0, 100)}%` }}
                        />
                    </div> : <></>}

                    {/* Progress Text */}
                    <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-muted-foreground">{isUploading ? "Uploading..." : "Complete"}</span>
                        <span className="text-xs text-muted-foreground">{Math.round(progress ?? 100)}%</span>
                    </div>
                </div>
            </div>
        </div>
    )
}