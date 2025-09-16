'use client'
import { Provider } from 'react-redux';
import store from '@redux/store';
import { useDispatch } from 'react-redux';
import { setAuthentication } from '@redux/slices/authen.slices';
import { JwtDecoded } from '@utility';
import { useEffect } from 'react';
import { Contact, Friend, Group, INotification } from '@models/service';
import { initializeListFriends } from '@redux/slices/friends.slices';
import { initializeListGroups } from '@redux/slices/group-chat.slices';
import { initializeNotifications } from '@redux/slices/notification.slices';
import { initialContacts, startLoadingContacts } from '@redux/slices/contacts.slices';

interface ReduxContextProps {
    children: React.ReactNode,
    jwtDecoded?: JwtDecoded,
    notifications: INotification[],
    contacts: Contact[]
};

export const ReduxContext = (props: ReduxContextProps) => {
    
    return (
        <Provider store={store}>
            <Context
            {...props}
            >
                {props.children}
            </Context>
        </Provider>
    )
}

const Context = ({ children, jwtDecoded, notifications, contacts }: ReduxContextProps) => {

    const dispatch = useDispatch();

    useEffect(() => {
        if (jwtDecoded) {
            dispatch(startLoadingContacts());
            dispatch(setAuthentication({
                token: jwtDecoded.token,
                user: { username: jwtDecoded.username, role: jwtDecoded.role }
            }));
            dispatch(initializeNotifications(notifications));
            dispatch(initialContacts(contacts));
        }
    }, [jwtDecoded]);

    return (
        <>
            {children}
        </>
    )
}
