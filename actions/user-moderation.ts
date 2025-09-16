'use server'

import { ResponseApi } from "@models/api";
import { IUserModeration } from "@models/service";
import {UserModerationService} from '@service/server';


export async function getUserModerationByUserIdAndTargetId({userId, targetId, scope} : { userId: string, targetId: string, scope: 'dm' | 'group'}) : Promise<ResponseApi<IUserModeration>>{
    try {
        const response = await UserModerationService.getUserModerationByUserIdAndTargetId({
            userId,
            targetId,
            scope
        });
        return response;
    } catch (error) {
        throw error;
    }
}