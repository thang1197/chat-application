export interface IUserModeration {
    userId: string;
    targetId: string;
    scope: 'dm' | 'group';
    action: 'block' | 'mute' | 'report';
    createdDate?: Date;
    updatedDate?: Date;
};