'use server'
export const handleUploadFile = async (file: File) : Promise<string> => {
    try {
        // Implement file upload logic here
        console.log("File uploaded successfully: ", file);
        const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
        const fileBuffer = Buffer.from(arrayBuffer);

        const base64String = fileBuffer.toString("base64"); // Convert Buffer to Base64
        return base64String;
    } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
    }
}