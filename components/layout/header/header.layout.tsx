'use client'
import { UsersActions } from "@actions";
import { ModalCustom, SearchInput, TableCustom, TableHead } from "@components/common";
import { SocketContext, useUserEventEmitter } from "@context";
import { useLoading } from "@customhook";
import { ResponseApi } from "@models/api";
import { INotification, Friend, RelationshipActionRequest } from "@models/service";
import { AuthenInterface } from "@redux/slices/authen.slices";
import { RootState } from "@redux/store";
import { SocketContextInterface } from "context/socket.context";
import { PropsWithChildren, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Socket } from "socket.io-client";
import { Notification } from "./notification.component";
import { RelationshipActionBroadcast, RelationshipEvent } from "@models/socketio";
import { MenuFunctions } from "./menu-function/menu-function";
import { SearchUsersModal } from "./search-users-modal.component";
import { RelationshipAction } from "@models/common";
import { Button } from "@components/common/shadcn/button";
import { LoadingOverlay } from "@components/common/loading";
import { HttpError } from "@exception";
import { useDispatch } from "react-redux";
import { updateNotifications, updateNotificationsStatus } from "@redux/slices/notification.slices";
import NotificationItem from "./notification-item.component";
import UserInformation from "./user-information.component";

const tableHead: TableHead[] = [
    {
        id: "username",
        title: "Username"
    },
    {
        id: "action",
        title: "Action"
    }
];

export function Header(): ReactNode {
    const [searchUserList, setSearchUserList] = useState<Friend[]>([]);
    const [isOpenModal, setIsModalModal] = useState<boolean>(false);
    const { startFetching, loading } = useLoading<HttpError>();
    const [userChannel, setUserChannel] = useState<Socket | undefined>(undefined);
    const notifications = useSelector((state: RootState) => state.notification.data);

    const unReadNotificationsQuantity = notifications.filter((item) => item.status === 'UNREAD').length;

    // Initial Socket IO Context
    const { socketIO, getSocketIO }: SocketContextInterface = useContext(SocketContext);

    // Initial Redux Context
    const authenInfo: AuthenInterface = useSelector((state: RootState) => state.authentication.data);

    // Handle search user
    const handleSearch = async (username: string) => {
        const listUser: Friend[] | null = await startFetching(async (): Promise<Friend[] | null> => {
            const result: ResponseApi = await UsersActions.searchUsersWithRelationship({
                searchUsername: username.trim(),
                username: authenInfo.user.username
            });
            if (result.status == 200) {
                return result.responseBody;
            }
            return null;
        });

        if (listUser) {
            setSearchUserList([...listUser]);
            setIsModalModal(true);
        }
    }

    useEffect(() => {
        if (getSocketIO('USER')) {
            setUserChannel(getSocketIO('USER'));
        }

    }, [socketIO]);

    useEffect(() => {
        if (userChannel) {
            console.log("userChannel: ", userChannel);
            userChannel.on(RelationshipEvent.notifyRelationshipAction, (data: INotification) => {
                if (data) {
                    // setNotifications((prev: INotification[]) => [...prev, data]);
                }
            });

            userChannel.on(RelationshipEvent.acceptRelationship, (data: RelationshipActionBroadcast) => {
                if (data) {
                    const relationshipAction: RelationshipActionBroadcast = data;
                    setSearchUserList((prev: Friend[]) =>
                        prev.map((item: Friend) =>
                            item.username === relationshipAction.username
                                ? { ...item, relationshipStatus: relationshipAction.relationshipStatus }
                                : item
                        )
                    );

                }
            });

            userChannel.on(RelationshipEvent.rejectRelationship, (data: RelationshipActionBroadcast) => {
                if (data) {
                    const relationshipAction: RelationshipActionBroadcast = data;
                    setSearchUserList((prev: Friend[]) =>
                        prev.filter((item: Friend) =>
                            item.username === relationshipAction.username
                                ? { ...item, relationshipStatus: relationshipAction.relationshipStatus }
                                : item
                        )
                    );
                }
            });
        }
    }, [userChannel]);

    return (
        <header className="bg-white border-b sticky top-0 z-10">
            <div className="container mx-auto px-4 py-1 flex items-center justify-between">

                <div className="flex-1 max-w-md mx-4">
                    <SearchInput
                        onSearch={handleSearch} />
                </div>

                <div className="flex items-center gap-2">

                    <div className="flex items-center gap-3 ml-2">

                        {/* Menu Function */}
                        <MenuFunctions />

                        {/* User Profile Dropdown */}
                        <UserInformation />

                        {/* Notification */}
                        <Notification quantity={unReadNotificationsQuantity}>
                            {notifications.length > 0 ? (
                                notifications.map((notification: INotification) => (
                                    <NotificationItem
                                        key={notification._id}
                                        socket={userChannel}
                                        notification={notification}
                                    />
                                ))
                            ) : (
                                <p className="px-4 py-3 text-gray-500">No new notifications</p>
                            )}
                        </Notification>

                        {/* Search User Modal */}
                        <SearchUsersModal
                            authenInfo={authenInfo}
                            isOpen={isOpenModal}
                            onClose={() => {
                                setIsModalModal(false);
                            }}
                            users={searchUserList}
                            userChannel={userChannel}
                        />

                        {/* Loading */}
                        <LoadingOverlay
                            isLoading={loading} />
                    </div>
                </div>
            </div>
        </header>
    )
}
