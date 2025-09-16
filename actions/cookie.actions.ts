"use server"
import { cookies } from 'next/headers';

export const getCookie = async (key: string): Promise<string | undefined> => {
    try {
        const cookieStore = await cookies();
        return cookieStore.get(key)?.value;
    } catch (error) {
        console.error("GET COOKIE ERROR: ", error);
        return undefined;
    }
}