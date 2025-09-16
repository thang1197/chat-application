"use server"
import { ResponseApi } from "@models/api";
import { Contact } from "@models/service";
import { UserService } from "@service/server";

export async function searchUsersByUsername (username : string) : Promise<ResponseApi>{
    try {
        const result : ResponseApi = await UserService.searchUsersByUsername(username);
        return result
    } catch (error) {
        throw error;
    }
}


export async function searchUsersWithRelationship ({username, searchUsername} : {username : string, searchUsername: string}) : Promise<ResponseApi>{
    try {
        const result : ResponseApi = await UserService.searchUsersWithRelationship({username, searchUsername});
        return result;
    } catch (error) {
        throw error;
    }
}

export async function getContactsByUsername ({username, contactType} : { username: string, contactType: 'user' | 'group' }) : Promise<ResponseApi<Contact[] | null>>{
    try {
        const result = await UserService.getContactsByUsername({username, contactType});
        return result;
    } catch (error) {
        throw error;
    }
}

