import { axiosInstance } from "@utility";

export async function downloadFile({ token, fileId }: { token: string, fileId: string }) {
    try {
        const response = await axiosInstance({
            token: token
        }).get(`/files/download/${fileId}`);
        // const result = response.data.data;
        console.log('Result download file: ', response);
    } catch (error) {
        console.log('Error Download Service: ', error);
    }
}