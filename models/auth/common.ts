export type LoginInfo = {
    username: string,
    password: string,
    provider: 'webapp' | 'google' | 'github'
};

export type LoginResult = {
    username: string,
    password: string,
    token: string
};
