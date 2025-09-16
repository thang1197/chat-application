'use server'
import { ResponseApi } from "@models/api";
import {HttpStatusCode} from '@exception';
import { getCookie } from "actions/cookie.actions";
import { generateResponse, instance } from "@utility";
import { Contact, IUserInfo, Friend } from "@models/service";
import { AxiosHeaders } from "axios";

export async function searchUsersByUsername(username: string): Promise<ResponseApi> {
    try {
        const response = await instance.get("/users", {
            params: {
                username: username
            }
        });

        const result: IUserInfo | null = response.data.data;
        return generateResponse<IUserInfo | null>(HttpStatusCode.OK, result);
    } catch (error) {
        throw error;
    }
}

/**
 * Search users
 * @param username 
 * @param searchUsername
 * @returns 
 */
export async function searchUsersWithRelationship({ username, searchUsername }: { username: string, searchUsername: string }): Promise<ResponseApi<Friend[] | null>> {
    try {
        const cookie = await getCookie("token");
        const response = await instance.get(`/users/${username}/search-users`, {
            params: {
                search: searchUsername
            },
            headers: {
                Authorization: `Bearer ${cookie}`
            }
        });

        const result: Friend[] | null = response.data.data;
        return generateResponse<Friend[] | null>(HttpStatusCode.OK, result);
    } catch (error) {
        throw error;
    }
}

export async function getContactsByUsername({ username, contactType }: { username: string, contactType: 'user' | 'group' }): Promise<ResponseApi<Contact[] | null>> {
    try {
        const cookie = await getCookie("token");
        const response = await instance.get(`/users/${username}/contacts`, {
            params: {
                username,
                'contact-type': contactType
            },
            headers: {
                Authorization: `Bearer ${cookie}`
            }
        });

        const result = response.data.data;
        return generateResponse<Contact[] | null>(HttpStatusCode.OK, result);
    } catch (error) {
        throw error;
    }
}